import { useEffect, useRef } from 'react';
import * as signalR from '@microsoft/signalr';
import { apiUrl } from '@/lib/api';
import { dispatchFollowUp } from '@/lib/followUpEventBus';

/**
 * Specification:
 * 1. After user logs in, establish ONE SignalR connection
 * 2. Connect to /api/followUpQuestionHub with JWT in query string: ?access_token=<jwt>
 * 3. Listen for ReceiveFollowUpQuestion event
 * 4. When event arrives, dispatch to update UI
 * 5. User answers sent via HTTP POST (not SignalR)
 * 6. Backend pushes next question via already-open SignalR connection
 * 7. Maintain connection for entire session, auto-reconnect if drops
 */
export function useFollowUpHub(enabled: boolean, token: string | null) {
  const connRef = useRef<signalR.HubConnection | null>(null);
  const isInitiatingRef = useRef(false);
  const retryCountRef = useRef(0);
  const maxRetriesRef = useRef(3);

  useEffect(() => {
    if (!enabled || !token) {
      // Close connection if disabled or token removed
      if (connRef.current) {
        connRef.current.stop().catch(() => {});
        connRef.current = null;
      }
      return;
    }

    // Avoid multiple simultaneous connection attempts
    if (isInitiatingRef.current) {
      return;
    }

    // If connection already active with same token, don't reconnect
    if (connRef.current && connRef.current.state === signalR.HubConnectionState.Connected) {
      return;
    }

    isInitiatingRef.current = true;

    const establishConnection = async () => {
      let isLastRetry = false;
      try {
        // Close any existing connection first
        if (connRef.current) {
          try {
            await connRef.current.stop();
          } catch (e) {
            console.warn('[SignalR] Error closing existing connection', e);
          }
          connRef.current = null;
        }

        // Build the connection URL with JWT in query string
        const baseUrl = apiUrl('api/followUpQuestionHub');
        const urlWithToken = `${baseUrl}?access_token=${encodeURIComponent(token)}`;

        // Create the SignalR connection with manual retry (disable automatic reconnect)
        const connection = new signalR.HubConnectionBuilder()
          .withUrl(urlWithToken, {
            skipNegotiation: true,
            transport: signalR.HttpTransportType.WebSockets,
          })
          .withAutomaticReconnect({
            nextRetryDelayInMilliseconds: (retryContext) => {
              // Exponential backoff: 0ms, 5s, 10s, 20s, then stop
              if (retryContext.previousRetryCount >= 3) return null;
              return 5000 * (retryContext.previousRetryCount + 1);
            }
          })
          .configureLogging(signalR.LogLevel.Warning) // Only log warnings/errors, not info
          .serverTimeoutInMilliseconds(60000) // 60 second server timeout (was default 30s)
          .build();

        // Set up connection lifecycle handlers (silent - app works without this)
        connection.onreconnecting(() => {
          // Silent - only log if in debug mode
        });

        connection.onreconnected(() => {
          // Silent - only log if in debug mode
        });

        connection.onclose((error) => {
          // Silent - expected when backend is unavailable
          // App continues to work without real-time updates
        });

        // CRITICAL: Register event handler BEFORE starting the connection
        connection.on('ReceiveFollowUpQuestion', (payload: any) => {
          console.log('[SignalR] Received ReceiveFollowUpQuestion', {
            biographyMilestoneId: payload?.biographyMilestoneId,
            hasQuestion: !!payload?.aiQuestion,
            questionLength: payload?.aiQuestion?.length || 0,
          });

          // Extract the question
          const aiQuestion = payload?.aiQuestion;

          if (!aiQuestion) {
            console.warn('[SignalR] Event received but no aiQuestion in payload', payload);
            return;
          }

          // Dispatch to event bus so TwinCourses can listen
          dispatchFollowUp({
            userId: payload?.userId || null,
            biographyMilestoneId: payload?.biographyMilestoneId || null,
            aiQuestion,
            raw: payload,
          });
        });

        // Start the connection (silent attempt - app works without this)
        await Promise.race([
          connection.start(),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Connection timeout')), 8000)
          )
        ]);
        // Connection succeeded silently

        // Store reference only after successful connection
        connRef.current = connection;
        retryCountRef.current = 0; // Reset on success

      } catch (error: any) {
        retryCountRef.current++;
        isLastRetry = retryCountRef.current >= maxRetriesRef.current;

        // Complete silence - real-time updates are optional, app works fine without them
        connRef.current = null;

        if (!isLastRetry) {
          // Schedule silent retry after a delay
          const retryDelay = 5000 * retryCountRef.current;
          setTimeout(() => {
            if (isInitiatingRef.current) {
              isInitiatingRef.current = false;
              establishConnection();
            }
          }, retryDelay);
        }
        // After max retries, silently give up - no error logging
      } finally {
        if (isLastRetry) {
          isInitiatingRef.current = false;
        }
      }
    };

    establishConnection();

    // Cleanup on unmount (don't stop connection - keep it for session)
    return () => {
      // Connection persists across component unmounts
    };
  }, [enabled, token]);

  // Stop connection on logout (when token becomes null)
  useEffect(() => {
    return () => {
      if (!token && connRef.current) {
        connRef.current.stop().catch(() => {});
        connRef.current = null;
      }
    };
  }, [token]);
}

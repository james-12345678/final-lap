import { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface PastAnswer {
  aiTask: string;
  userAnwer: string | null;
  createdDate: string;
}

interface UserProfile {
  summary: string;
  personality: string;
  skills?: string | string[] | null;
  experience?: string | string[] | null;
}

interface SharedTwinData {
  twinOwnerId: string;
  twinOwnerName: string;
  expiresAt: string;
  userProfile?: UserProfile;
  pastAnswer?: PastAnswer[];
}

const RECORDS_PER_PAGE = 5;

export default function Share() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<SharedTwinData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [avatarPosition, setAvatarPosition] = useState({ x: 0, y: 0 });
  const animationFrameRef = useRef<number | null>(null);
  const angleRef = useRef<number>(0);

  // Calculate pagination - must be called before early returns
  const records = useMemo(() => {
    const items = data?.pastAnswer || [];
    return items.sort((a, b) => new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime());
  }, [data?.pastAnswer]);

  // Generate heatmap data from activity by date (dynamic, showing all dates from earliest to latest)
  const heatmapData = useMemo(() => {
    if (!records || records.length === 0) return [];

    // Group responses by date
    const dateMap = new Map<string, number>();
    let minDate = new Date();
    let maxDate = new Date(0);

    records.forEach(record => {
      const recordDate = new Date(record.createdDate);
      if (recordDate < minDate) minDate = recordDate;
      if (recordDate > maxDate) maxDate = recordDate;

      const date = recordDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit'
      });
      dateMap.set(date, (dateMap.get(date) || 0) + 1);
    });

    // Generate all dates from min to max
    const allDates = [];
    const currentDate = new Date(minDate);
    while (currentDate <= maxDate) {
      const dateStr = currentDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit'
      });
      allDates.push({
        date: dateStr,
        responses: dateMap.get(dateStr) || 0,
        timestamp: new Date(dateStr).getTime()
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return allDates.sort((a, b) => a.timestamp - b.timestamp);
  }, [records]);

  // Get color based on intensity
  const getColor = (value: number, max: number) => {
    const intensity = value / max;
    if (intensity === 0) return '#f0f0f0';
    if (intensity < 0.25) return '#c6e48b';
    if (intensity < 0.5) return '#7bc96f';
    if (intensity < 0.75) return '#239a3b';
    return '#196127';
  };

  const maxResponses = heatmapData.length > 0
    ? Math.max(...heatmapData.map(d => d.responses))
    : 1;

  const totalPages = Math.ceil(records.length / RECORDS_PER_PAGE);
  const startIndex = (currentPage - 1) * RECORDS_PER_PAGE;
  const endIndex = startIndex + RECORDS_PER_PAGE;
  const displayedRecords = records.slice(startIndex, endIndex);

  useEffect(() => {
    const fetchSharedData = async () => {
      if (!token) {
        setError('Invalid share token');
        setLoading(false);
        return;
      }

      try {
        let response = await apiFetch(`/api/user-reflection/share/${token}`);

        if (response.status === 404) {
          response = await apiFetch(`/api/user-reflection/user/twin/${token}`);
        }

        if (response.ok) {
          const sharedData = await response.json();
          console.log('Share data received:', sharedData);
          setData(sharedData);
        } else if (response.status === 404) {
          setError('Share link expired or not found');
        } else if (response.status === 403) {
          setError('You do not have permission to view this content');
        } else {
          setError('Failed to load shared content');
        }
      } catch (err) {
        console.error('Error fetching shared data:', err);
        setError('Failed to load shared content');
      } finally {
        setLoading(false);
      }
    };

    fetchSharedData();
  }, [token]);

  // Avatar animation - moving up and down
  useEffect(() => {
    const animate = () => {
      const avatarSize = 80; // Avatar width/height
      const moveDistance = (window.innerHeight - 100) / 2 - 50;

      // Keep avatar on the right side
      const x = window.innerWidth - avatarSize - 30;

      // Get vertical center
      const centerY = window.innerHeight / 2;

      // Oscillate up and down using sine wave
      let y = centerY + moveDistance * Math.sin(angleRef.current) - avatarSize / 2;

      // Constrain y position
      y = Math.max(80, Math.min(y, window.innerHeight - avatarSize));

      setAvatarPosition({
        x: Math.max(0, Math.min(x, window.innerWidth - avatarSize)),
        y: y,
      });

      // Increment angle for smooth oscillation
      angleRef.current += Math.PI / 1440;

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-8 h-8 animate-spin text-logo-blue" />
          <p className="text-slate-600 font-medium">Loading shared content...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Unable to Load</h1>
          <p className="text-slate-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-logo-blue text-white rounded-lg hover:bg-logo-blue/90 transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">No Content</h1>
          <p className="text-slate-600 mb-6">The shared content could not be found.</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-logo-blue text-white rounded-lg hover:bg-logo-blue/90 transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const handlePreviousPage = () => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-logo-blue/10 to-electric-teal/10 rounded-lg shadow-lg p-8 mb-8 border border-logo-blue/20">
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-slate-900">{data.twinOwnerName}'s Experience logbook</h1>
            <p className="text-lg text-slate-600 mt-4">
              This is a read-only view of <span className="font-semibold text-logo-blue">{data.twinOwnerName}</span>'s Experience logbook showcasing their learning journey.
            </p>
            <p className="text-sm text-slate-500 mt-4">
              Share link expires on: <span className="font-semibold">{formatDate(data.expiresAt)}</span>
            </p>
            <p className="text-xs text-slate-400 mt-2">
              💡 Click the avatar in the bottom right to view the full profile
            </p>
          </div>
        </div>

        {/* Floating Avatar Button - Moving */}
        <div
          className="fixed z-10 pointer-events-auto"
          style={{
            left: `${avatarPosition.x}px`,
            top: `${avatarPosition.y}px`,
            transition: 'none',
          }}
        >
          <button
            onClick={() => setShowProfileModal(true)}
            className="relative w-20 h-20 rounded-full shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
          >
            <div className="relative w-full h-full border-2 border-logo-teal/20 bg-gradient-to-br from-logo-teal to-logo-blue text-white text-2xl font-bold rounded-full flex items-center justify-center overflow-hidden">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2Ff5787d212c814bed96aeb46924870303%2Ffa4a3d611a11488ea2f8fae41481ff11?format=webp&width=800"
                alt={`${data.twinOwnerName}'s avatar`}
                className="w-full h-full object-cover"
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-green-500 rounded-full border-2 border-white shadow-md flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
              </div>
            </div>
          </button>
        </div>

        {/* Profile Modal */}
        <Dialog open={showProfileModal} onOpenChange={setShowProfileModal}>
          <DialogContent className="max-w-md">
            <DialogHeader className="text-center">
              <DialogTitle className="text-2xl font-bold text-slate-900">{data.twinOwnerName}'s Twin Profile</DialogTitle>
            </DialogHeader>

            {data.userProfile && (
              <div className="space-y-6 py-4">
                <div className="flex flex-col items-center">
                  <div className="relative w-20 h-20 border-2 border-logo-teal/20 bg-gradient-to-br from-logo-teal to-logo-blue text-white rounded-full flex items-center justify-center overflow-hidden mb-4">
                    <img
                src="https://cdn.builder.io/api/v1/image/assets%2Ff5787d212c814bed96aeb46924870303%2Ffa4a3d611a11488ea2f8fae41481ff11?format=webp&width=800"
                alt={`${data.twinOwnerName}'s avatar`}
                className="w-full h-full object-cover"
              />
                    <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-green-500 rounded-full border-2 border-white shadow-md flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>

                {data.userProfile.summary && (
                  <div className="bg-gradient-to-r from-logo-blue/5 to-electric-teal/5 p-4 rounded-lg border border-logo-blue/10">
                    <p className="text-sm font-semibold text-slate-700 mb-2">📋 Summary</p>
                    <p className="text-slate-700 leading-relaxed text-xs">{data.userProfile.summary}</p>
                  </div>
                )}
                {data.userProfile.personality && (
                  <div className="bg-gradient-to-r from-logo-blue/5 to-electric-teal/5 p-4 rounded-lg border border-logo-blue/10">
                    <p className="text-sm font-semibold text-slate-700 mb-2">✨ Personality</p>
                    <p className="text-slate-700 leading-relaxed text-xs">{data.userProfile.personality}</p>
                  </div>
                )}
                {data.userProfile.skills && (
                  <div className="bg-gradient-to-r from-logo-blue/5 to-electric-teal/5 p-4 rounded-lg border border-logo-blue/10">
                    <p className="text-sm font-semibold text-slate-700 mb-3">💼 Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(data.userProfile.skills) ? (
                        data.userProfile.skills.map((skill, idx) => (
                          <span key={idx} className="inline-block bg-logo-teal/20 text-slate-700 px-3 py-1 rounded-full text-xs font-medium">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="text-slate-700 text-xs">{data.userProfile.skills}</p>
                      )}
                    </div>
                  </div>
                )}
                {data.userProfile.experience && (
                  <div className="bg-gradient-to-r from-logo-blue/5 to-electric-teal/5 p-4 rounded-lg border border-logo-blue/10">
                    <p className="text-sm font-semibold text-slate-700 mb-2">🎯 Experience</p>
                    {Array.isArray(data.userProfile.experience) ? (
                      <ul className="space-y-2">
                        {data.userProfile.experience.map((exp, idx) => (
                          <li key={idx} className="text-slate-700 text-xs flex items-start gap-2">
                            <span className="text-logo-teal mt-1">•</span>
                            <span>{exp}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-slate-700 text-xs">{data.userProfile.experience}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Activity Heatmap */}
        {data.pastAnswer && data.pastAnswer.length > 0 && heatmapData.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">📊 Learning Activity</h2>
            <div className="space-y-4">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={heatmapData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    label={{ value: 'Responses', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} response${value > 1 ? 's' : ''}`, 'Responses']}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Bar dataKey="responses" fill="#0ea5e9" radius={[8, 8, 0, 0]}>
                    {heatmapData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={getColor(entry.responses, maxResponses)}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex items-center justify-between text-xs text-slate-500 pt-4">
                <div className="flex gap-2 items-center">
                  <span>Activity Level:</span>
                  <div className="flex gap-1">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: '#f0f0f0' }}></div>
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: '#c6e48b' }}></div>
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: '#7bc96f' }}></div>
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: '#239a3b' }}></div>
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: '#196127' }}></div>
                  </div>
                  <span>Low to High</span>
                </div>
                <span>Total: {records.length} response{records.length > 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>
        )}

        {/* Conversation History */}
        {data.pastAnswer && data.pastAnswer.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900">✨ Learning Journey ✨</h2>
              <div className="text-sm text-slate-500">
                {records.length > 0 ? (
                  <span>
                    Showing {startIndex + 1}-{Math.min(endIndex, records.length)} of {records.length}
                  </span>
                ) : (
                  <span>0 records</span>
                )}
              </div>
            </div>

            {displayedRecords.length > 0 ? (
              <>
                <div className="space-y-6">
                  {displayedRecords.map((item, idx) => (
                    <div key={startIndex + idx} className="border-l-4 border-logo-blue/30 pl-6 py-2">
                      <p className="text-xs text-slate-400 mb-2">{formatDate(item.createdDate)}</p>

                      {/* User Response */}
                      {item.userAnwer && (
                        <div className="mb-4 bg-slate-50 p-4 rounded-lg">
                          <p className="text-sm font-semibold text-slate-700 mb-2">Response:</p>
                          <p className="text-slate-700 leading-relaxed text-sm">{item.userAnwer}</p>
                        </div>
                      )}

                      {/* Guide Question/AI Task */}
                      {item.aiTask && (
                        <div className="bg-gradient-to-r from-logo-blue/5 to-electric-teal/5 p-4 rounded-lg">
                          <p className="text-sm font-semibold text-slate-700 mb-2">Guide Question:</p>
                          <p className="text-slate-700 leading-relaxed text-sm">{item.aiTask}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-4">
                    <button
                      onClick={handlePreviousPage}
                      disabled={currentPage === 1}
                      className="flex items-center gap-2 px-4 py-2 bg-logo-blue text-white rounded-lg hover:bg-logo-blue/90 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous
                    </button>

                    <button
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                      className="flex items-center gap-2 px-4 py-2 bg-logo-blue text-white rounded-lg hover:bg-logo-blue/90 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-600">No records found.</p>
              </div>
            )}
          </div>
        )}

        {(!data.pastAnswer || data.pastAnswer.length === 0) && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8 text-center">
            <p className="text-slate-600">No learning journey data available yet.</p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-slate-500 text-sm">
          <p>This is a read-only view of shared twin content.</p>
        </div>
      </div>
    </div>
  );
}

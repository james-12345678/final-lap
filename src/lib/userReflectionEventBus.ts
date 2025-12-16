export const userReflectionEventBus = new EventTarget();
export type UserReflectionEventDetail = {
  userId?: string | null;
  aiResponse: string;
  raw?: any;
};

export const dispatchUserReflection = (detail: UserReflectionEventDetail) => {
  try {
    console.log('userReflectionEventBus: Dispatching user reflection response', {
      timestamp: new Date().toISOString(),
      aiResponseLength: detail.aiResponse.length,
      aiResponsePreview: detail.aiResponse.substring(0, 100),
    });
    const ev = new CustomEvent('userReflection', { detail });
    const result = userReflectionEventBus.dispatchEvent(ev);
    console.log('userReflectionEventBus: Event dispatched', { eventDispatched: result });
  } catch (e) {
    console.error('userReflectionEventBus: dispatchUserReflection failed', e);
  }
};

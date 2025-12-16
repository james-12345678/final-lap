export const followUpEventBus = new EventTarget();
export type FollowUpEventDetail = {
  userId?: string | null;
  biographyMilestoneId?: string | null;
  aiQuestion: string;
  raw?: any;
};

export const dispatchFollowUp = (detail: FollowUpEventDetail) => {
  try {
    console.log('followUpEventBus: Dispatching follow-up question event', {
      timestamp: new Date().toISOString(),
      biographyMilestoneId: detail.biographyMilestoneId,
      aiQuestionLength: detail.aiQuestion.length,
      aiQuestionPreview: detail.aiQuestion.substring(0, 100),
    });
    const ev = new CustomEvent('followUpQuestion', { detail });
    const result = followUpEventBus.dispatchEvent(ev);
    console.log('followUpEventBus: Event dispatched', { eventDispatched: result });
  } catch (e) {
    console.error('followUpEventBus: dispatchFollowUp failed', e);
  }
};

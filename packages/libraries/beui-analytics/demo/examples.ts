export const photoTour =
  "Show me lots of pictures of Howrah Bridge in Kolkata, by day and at night. Put them in one swipeable photo carousel with credits.";
export const photoWalk =
  "Show a carousel of photos of the ghats in Varanasi at sunrise. Then offer a list of other places I can choose to see next.";
export const visitBudget =
  "We're two adults visiting a museum. Entry is INR 150 each. Audio guides cost INR 60 each and we might add up to two. Let me adjust the quantities and see the total before I decide.";
export const packing =
  "Make me a swipeable packing checklist. I've packed my passport but still need my camera, charger and a rain jacket.";
export const inbox =
  "Give me a dismissible inbox of these updates, newest first. At 09:15 the platform changed to 5. At 09:00 the train was 12 minutes late.";
export const ticker =
  "Give me a compact scrolling status ticker. Search is healthy, email has a ten-minute delay and login is unavailable.";
export const guide =
  "Make a numbered dock guide for three days in Kolkata. Day one is Howrah Bridge, day two is College Street, day three is Park Street. Give me a short walk for each day.";
export const chapters =
  "Make a guide with sidebar chapters for a field trip. Arrival at Gate 2, lunch in the garden, then the bus from Gate 4.";
export const examplePrompts: Record<string, string> = {
  "context-menu": photoTour,
  "cylinder-carousel": photoTour,
  "image-viewer": photoTour,
  "add-to-cart": visitBudget,
  "delete-button": visitBudget,
  "lock-toggle": visitBudget,
  "text-morph": visitBudget,
  "swipeable-list": packing,
  "click-burst": packing,
  "animated-toast-stack": inbox,
  "notification-bell": inbox,
  marquee: ticker,
  "action-swap": ticker,
  dock: guide,
  "bounce-sidebar": chapters,
  "shared-layout-bg": photoWalk,
};

// What the tools are called and say here, instead of the bots' own (WORDS in dashboard.js).
module.exports = {
  read: "fridge_read", write: "fridge_write", skill: "fridge", mark: "[Fridge] ",
  learn: "For a new board call it with guide: true first.", all: "guide: true gives them all.", where: "fridge_read({guide: true})",
  off: "Fridge is off.", nobody: "Fridge is off.", another: "another chat",
  reads: "Read the user's Fridge, their boards of cards to see things at a glance (a dashboard): its boards", writes: "Put cards on the user's Fridge (their dashboard)", named: "Board name, made if new. Empty: the first board.",
  title: "Fridge", dashboard: "user's fridge holds boards. A board", tab: "board",
  whose: "\n- The boards are the user's, filled from any of their chats. You may update any card: change only those they ask for, and leave the rest alone.",
  routine: "tell the user they can ask you for it from any chat, or press the card's update button.",
};

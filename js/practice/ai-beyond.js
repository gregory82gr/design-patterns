/* Practice steps: Beyond the basic LLM. The format is described in js/practice.js. */
DPS.practice['ai-beyond'] = [
  {
    kind: 'sort', title: 'Which kind is it?',
    task: 'Four ideas you will hear about. Match each description.',
    groups: [['moe', 'mixture of experts'], ['reason', 'reasoning model'], ['multi', 'multimodal'], ['diff', 'diffusion']],
    items: [
      ['Only a few parts of the model work on each token.', 'moe', 'A router picks the experts for each token.'],
      ['It writes down steps before it answers.', 'reason', 'Slower and more expensive, but better at hard problems.'],
      ['You send a photo and ask what is in it.', 'multi', 'It works with more than text.'],
      ['It starts with noise and slowly makes a picture.', 'diff', 'At each step it removes a little noise.']]
  },
  {
    kind: 'order', title: 'How a picture appears',
    task: 'Follow a diffusion model while it draws “a red boat”.',
    items: [
      ['You write “a red boat”', 'Someone has to say what to draw.'],
      ['Begin with an image of pure noise', 'You have the words. What does the canvas look like at first?'],
      ['Remove a little noise, guided by the words', 'The image is all noise.'],
      ['Do it again, many times', 'One step is not enough to see a boat.'],
      ['A clear picture of a red boat', 'All the noise is gone.']]
  }
];

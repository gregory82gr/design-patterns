/* Practice steps: GraphRAG. The format is described in js/practice.js. */
DPS.practice['ai-graphrag'] = [
  {
    kind: 'order', title: 'Follow the links',
    task: 'The question: “In which city is the battery of my bike made?” No single page has the answer. Follow the links.',
    items: [
      ['Start at the bike', 'What does the question begin with?'],
      ['The bike uses battery B7', 'You are at the bike. Which part do we need?'],
      ['Battery B7 is made by Volta', 'You have the battery. Who makes it?'],
      ['Volta’s factory is in Patras', 'You have the company. Where is it?'],
      ['Answer: Patras', 'You have followed all the links.']],
    after: 'Each link is easy. A graph is good at joining them.'
  },
  {
    kind: 'sort', title: 'Do you need a graph?',
    task: 'A graph costs more to build. Normal RAG is enough when <b>one piece of text</b> has the answer.',
    groups: [['rag', 'normal RAG'], ['graph', 'graph']],
    items: [
      ['“When does the library open?”', 'rag', 'One sentence on one page.'],
      ['“Which products use parts from the same supplier?”', 'graph', 'You must connect many products with many suppliers.'],
      ['“How do I reset my password?”', 'rag', 'One page explains it.'],
      ['“Who worked with someone who worked with Ana?”', 'graph', 'Two links in a row.']]
  }
];

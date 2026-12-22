/* Practice steps: Deployment Diagram. The format is described in js/practice.js. */
DPS.practice['uml-deployment'] = [
  {
    kind: 'draw', title: 'Connect the machines',
    task: 'A library has an app for its members. The <b>phone</b> talks to the <b>web server</b> over HTTPS. The web server talks to the <b>database</b> over TCP, and to the <b>mail server</b> over SMTP, the protocol for e-mail. Draw the three lines.',
    palette: [['https', 'HTTPS', 'line'], ['tcp', 'TCP', 'line'], ['smtp', 'SMTP', 'line']],
    uml: { width: 660, height: 250,
      nodes: [{ id: 'phone', x: 15, y: 80, w: 140, h: 80, shape: 'node', stereo: 'device', title: 'Phone' }, { id: 'web', x: 250, y: 80, w: 160, h: 80, shape: 'node', stereo: 'server', title: 'Web server' },
        { id: 'db', x: 505, y: 15, w: 140, h: 80, shape: 'node', stereo: 'database', title: 'Database' }, { id: 'mail', x: 505, y: 155, w: 140, h: 80, shape: 'node', stereo: 'server', title: 'Mail server' }],
      edges: [{ id: 'a', from: 'phone', to: 'web', type: 'line', pick: 'https', both: true, label: 'HTTPS', hint: 'Which protocol do web pages use?' }, { id: 'b', from: 'web', to: 'db', type: 'line', pick: 'tcp', both: true, label: 'TCP', labelDy: -8, hint: 'Which protocol does the task name for the database?' },
        { id: 'c', from: 'web', to: 'mail', type: 'line', pick: 'smtp', both: true, label: 'SMTP', labelDy: 26, hint: 'Which protocol is for e-mail?' }] },
    missing: ['a', 'b', 'c'],
    why: { a: 'A line between two machines means that they can talk. The label says how.', b: 'The phone has no line to the database: it always goes through the web server.', c: 'Without this line, no reminders are sent.' }
  },
  {
    kind: 'draw', title: 'Put the files where they run',
    task: 'Now the files, called <b>artifacts</b>. <b>library.apk</b> is the app for the phone, and <b>Library.Web.dll</b> is the website. <b>Reminders.dll</b> runs on the web server too. Draw an arrow from each file to the machine it is installed on.',
    palette: [['deploy', '\u00ABdeploy\u00BB: is installed on', 'dep']],
    uml: { width: 660, height: 230,
      nodes: [{ id: 'apk', x: 15, y: 15, w: 170, title: 'library.apk', stereo: 'artifact' }, { id: 'dll', x: 245, y: 15, w: 170, title: 'Library.Web.dll', stereo: 'artifact' }, { id: 'rem', x: 475, y: 15, w: 170, title: 'Reminders.dll', stereo: 'artifact' },
        { id: 'phone', x: 25, y: 140, w: 150, h: 80, shape: 'node', stereo: 'device', title: 'Phone' }, { id: 'web', x: 250, y: 140, w: 160, h: 80, shape: 'node', stereo: 'server', title: 'Web server' }, { id: 'db', x: 490, y: 140, w: 150, h: 80, shape: 'node', stereo: 'database', title: 'Database' }],
      edges: [{ id: 'a', from: 'apk', to: 'phone', type: 'dep', pick: 'deploy' }, { id: 'b', from: 'dll', to: 'web', type: 'dep', pick: 'deploy' }, { id: 'c', from: 'rem', to: 'web', type: 'dep', pick: 'deploy' }] },
    missing: ['a', 'b', 'c'],
    why: { a: 'You can also draw the file inside the machine: it means the same.', c: 'One machine can hold many files.' }
  },
  {
    kind: 'sort', title: 'Machine, file or connection?',
    task: 'These are the three things you find in a deployment diagram. What is each of these?',
    groups: [['node', 'machine (node)'], ['file', 'file (artifact)'], ['path', 'connection']],
    items: [
      ['A laptop', 'node', 'Something runs on it.'],
      ['Shop.dll', 'file', 'The build made it, and it has to be copied somewhere.'],
      ['HTTPS between the phone and the server', 'path', 'It is how two machines talk.'],
      ['A server in the cloud', 'node', 'You can\u2019t touch it, but programs still run on it.'],
      ['A container image', 'file', 'It waits in a store until a machine runs it.']]
  }
];

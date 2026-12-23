(function () {
  DPS.registerPattern({
    id: 'q-math-security', section: 'quantum', kind: 'lesson', depth: true, category: 'Under the hood', minutes: 18,
    name: 'Security, today and tomorrow',
    tagline: 'Why Shor opens RSA but Grover hardly scratches AES, what replaces the broken locks, and what quantum key distribution can and can’t do.',
    lesson: {
      why: `<p>Several lessons said in passing that quantum computers threaten today’s encryption, and that the replacement is already here. As a developer you will meet this in your own systems, long before you meet a quantum computer. So this page takes the claims one by one, with numbers small enough to check.</p>
<p>Two things are often mixed up, and we keep them apart: <b>post-quantum cryptography</b> is ordinary software against quantum attackers. <b>Quantum key distribution</b> is quantum hardware for exchanging keys.</p>`,
      concepts: [
        {
          title: 'How a period opens RSA',
          also: ['q-qft'],
          from: ['q-verify', '<p>“Breaking RSA-2048 with Shor needs fault-tolerant hardware”, said the lesson. But Shor finds periods and factors. What has that to do with a secret message?</p>'],
          picture: '<p>A lock is a wheel: everybody may turn it three clicks forward to lock it. Going back is impossible, but if you keep turning forward, the wheel comes around. Whoever knows how many clicks a full round has can work out how many more are needed.</p>',
          guide: { see: 'A toy RSA with the public numbers 33 and 3, and an attacker who can find periods.', play: ['Follow the message <b>4</b> through the table.', 'Try other messages. The attacker’s key changes, the result is always right.'], keep: 'Locking is raising to a power. Powers repeat with a period, and the period gives a second key.' },
          see: { widget: 'qmRsa' },
          formula: ['lock: c = m³ (mod 33)', 'open: m = c⁷ (mod 33)', 'attack: 3 · d = 1 (mod r)'],
          parts: [['m, c', 'the message and the locked message, as numbers'], ['3 and 33', 'the public key: everyone knows it'], ['7', 'the private key. Its owner computed it from 33 = 3 × 11'], ['r', 'the period of the powers of c'], ['d', 'a key that the attacker builds from the period']],
          numbers: `<p>The message is 4. 4³ = 64 = 33 + 31, so c = <b>31</b>.</p>
<p>The owner: 31⁷ leaves <b>4</b>.</p>
<p>The attacker: the powers of 31 are 31, 4, 25, 16, 1. The period is <b>5</b>. A key d with 3 × d = 1 more than a multiple of 5 is <b>2</b>, because 3 × 2 = 6. And 31² = 961 = 29 × 33 + 4: the message is <b>4</b>.</p>`,
          name: `<p>With real keys of 2,048 bits the period is astronomically long, and Shor’s algorithm is the only known fast way to find it. <b>Elliptic curves</b> (ECDH, ECDSA) hide a period of another kind and fall in the same way. Their keys are shorter, so they need an even smaller quantum computer.</p>
<p>No such machine exists yet. The estimates of its size have been falling: for RSA-2048 from 20 million noisy qubits (2019) to under one million (<a href="https://arxiv.org/abs/2505.15917" target="_blank" rel="noopener">2025</a>), and for 256-bit elliptic curves to under half a million (<a href="https://arxiv.org/abs/2603.28846" target="_blank" rel="noopener">2026</a>). Some newer papers go lower still, with hardware that has yet to be shown.</p>`
        },
        {
          title: 'Why longer keys save AES but not RSA',
          also: ['q-speedup', 'q-resources'],
          from: ['q-amplification', '<p>Grover “roughly halves the effective key length; AES-256 stays safe”. Then why don’t we just use longer RSA keys as well?</p>'],
          picture: '<p>A burglar learns a trick. Against one kind of lock it is as if half of the digits were missing: use twice as many and you are safe again. Against the other kind it reads the digits off the lock. More digits only mean a little more reading.</p>',
          guide: { see: 'What a longer key costs each attacker.', play: ['Go to RSA with <b>15,360</b> bits: the classical attack becomes hopeless, Shor’s work grows about 400 times.', 'Compare the AES rows: Grover halves the exponent, and doubling the key brings it back.'], keep: 'AES has no hidden rhythm, so only Grover’s square root applies. RSA has one, so Shor applies.' },
          see: { widget: 'qmKeys' },
          formula: ['Grover on AES: √(2ᵏ) = 2^(k/2)', 'Shor on RSA: about n³'],
          parts: [['k', 'the length of the AES key in bits'], ['2ᵏ', 'the number of possible keys'], ['n', 'the length of the RSA key in bits'], ['n³', 'roughly the number of gates with simple multiplication']],
          numbers: `<p>AES-256: √(2²⁵⁶) = <b>2¹²⁸</b> steps. That stays out of reach.</p>
<p>AES-128: 2⁶⁴ steps, one after the other. At a million steps per second this takes 2⁶⁴ ÷ 10⁶ seconds, about <b>585,000 years</b>, and a real step on error-corrected qubits is slower.</p>
<p>RSA from 2,048 to 4,096 bits: 2³ = <b>8</b> times the work for Shor. No protection.</p>`,
          name: '<p>So symmetric encryption (AES) and hashes (SHA-2, SHA-3) stay. NIST <a href="https://csrc.nist.gov/pubs/ir/8547/final" target="_blank" rel="noopener">doesn’t expect to replace them</a> because of quantum computers. What must be replaced are the <b>public-key</b> parts: key exchange and signatures.</p>'
        },
        {
          title: 'New locks for ordinary computers',
          from: ['q-speedup', '<p>Post-quantum cryptography “runs on ordinary computers”, and .NET 10 already has it. What is it built on, if factoring and periods are out?</p>'],
          picture: '<p>Someone gives you clues to a secret number, and every clue is slightly wrong. One clue is useless, and many clues contradict each other. The person who knows the secret has no trouble: the errors are small and simply get rounded away.</p>',
          guide: { see: 'A toy with one secret number, s = 5, and remainders by 17.', play: ['Leave the errors on: three equations, three different answers.', 'Turn the errors off: every equation gives the secret away.', 'Send a 0 and a 1 and see how the owner reads them.'], keep: 'Small errors hide the secret from everyone else, and the owner can round them off.' },
          see: { widget: 'qmLattice' },
          formula: ['b = a · s + e (mod q)'],
          parts: [['a, b', 'the public key: many such pairs'], ['s', 'the secret'], ['e', 'a small error, different every time'], ['q', 'all calculations are remainders by q']],
          numbers: `<p>q = 17, s = 5. For a = 3, 11 and 6 with the errors 1, −1 and 0 we get b = 16, 3 and 13. Without knowing the errors, the three equations point to s = 11, 8 and 5.</p>
<p>To send a 1: add the first and the third equation and add 8, half of 17. a: 3 + 6 = 9. b: 16 + 13 + 8 = 37, remainder 3.</p>
<p>The owner computes 3 − 5 × 9 = −42, remainder <b>9</b>. That is close to 8, not to 0: the bit is <b>1</b>.</p>`,
          name: `<p>This is the idea behind <b>ML-KEM</b>, with hundreds of secret numbers instead of one. There is no known rhythm in it for Shor to find. That is long experience, not a proof, and it is why NIST also prepares standards built on other problems.</p>
<div class="table-scroll"><table class="notation"><thead><tr><th>Standard</th><th>For</th><th>December 2026</th></tr></thead><tbody>
<tr><td>ML-KEM (FIPS 203)</td><td>agreeing on a key</td><td>final since August 2024</td></tr>
<tr><td>ML-DSA (FIPS 204)</td><td>signatures</td><td>final since August 2024</td></tr>
<tr><td>SLH-DSA (FIPS 205)</td><td>signatures built on hashes only</td><td>final since August 2024</td></tr>
<tr><td>FN-DSA (FIPS 206), HQC</td><td>signatures; a second way to agree on a key</td><td><a href="https://csrc.nist.gov/projects/post-quantum-cryptography/post-quantum-cryptography-standardization" target="_blank" rel="noopener">chosen, not published yet</a></td></tr>
</tbody></table></div>
<p>NIST’s plan, <a href="https://csrc.nist.gov/pubs/ir/8547/final" target="_blank" rel="noopener">final since October 2026</a>: RSA and elliptic curves are deprecated after 2030 and disallowed after 2035. <b>Key exchange comes first</b>, because someone can record encrypted traffic today and open it later. A signature only has to hold until it is checked, so it can follow. During the change, many systems use both an old and a new method together, so that both would have to break.</p>`
        },
        {
          title: 'A key that notices a listener',
          also: ['q-gates'],
          from: ['q-measurement', '<p>The lesson said that no-cloning is “why quantum communication can detect eavesdroppers”. How does that work in practice?</p>'],
          picture: '<p>You send a letter written in soap bubbles. Whoever reads it has to touch them. They can blow new bubbles afterwards, but they don’t know exactly how the old ones looked, so some will be wrong.</p>',
          guide: { see: 'Ann sends each bit in one of two ways, as 0/1 or as +/−, chosen at random. Ben also guesses how to ask.', play: ['Send with <b>nobody</b> on the line: no errors where Ann and Ben chose the same way.', 'Let <b>Eve</b> measure and send on. About a quarter of the kept bits is now wrong.'], keep: 'Eve can’t copy the qubit and doesn’t know the right question. Asking the wrong one leaves traces.' },
          see: { widget: 'qmBb84' },
          formula: ['error with Eve: ½ × ½ = ¼', 'unnoticed: (¾)ⁿ'],
          parts: [['first ½', 'the chance that Eve asks the wrong question'], ['second ½', 'the chance that Ben then gets the wrong bit'], ['n', 'how many of the kept bits Ann and Ben compare and then discard']],
          numbers: `<p>Ann sends |0⟩. Eve asks “+ or −?” and sends on |+⟩, say. Ben asks “0 or 1?” and gets a coin: that is the idea “the order of questions matters” from <a href="#/quantum/q-math-measure">page 2</a>.</p>
<p>Ann and Ben compare 20 bits. The chance that Eve causes no error in any of them is 0.75²⁰ = <b>0.3%</b>.</p>`,
          name: `<p>This is <b>BB84</b> (Bennett and Brassard, 1984), the first protocol for <b>quantum key distribution</b> (QKD). Its strength comes from physics, not from a hard calculation. But read the small print next to post-quantum cryptography (PQC):</p>
<div class="table-scroll"><table class="notation"><thead><tr><th></th><th>PQC, such as ML-KEM</th><th>QKD, such as BB84</th></tr></thead><tbody>
<tr><td>Runs on</td><td>ordinary computers and networks</td><td>photon sources, detectors, special links</td></tr>
<tr><td>Trusts</td><td>that a calculation is hard</td><td>physics, and that the devices do what they should</td></tr>
<tr><td>Does</td><td>key exchange and signatures</td><td>key exchange only; it must know by other means that Ben is really Ben</td></tr>
<tr><td>Reach</td><td>the whole internet</td><td>limited; long distances need satellites or trusted stations in between</td></tr>
</tbody></table></div>
<p>For these reasons the British <a href="https://www.ncsc.gov.uk/whitepaper/quantum-networking-technologies" target="_blank" rel="noopener">NCSC</a> recommends PQC as the main answer and doesn’t support QKD for government use. Researchers still work on QKD, and some networks use it as an extra layer. If you write software, your task is PQC.</p>`
        }
      ],
      keep: [
        'RSA and elliptic curves hide a period. Shor finds it, and longer keys hardly help.',
        'AES and hashes have no such rhythm. Grover only takes a square root, so AES-256 stays safe.',
        'Post-quantum cryptography is ordinary software. ML-KEM, ML-DSA and SLH-DSA are final standards.',
        'Quantum key distribution needs quantum hardware, only makes keys, and still needs proof of who is talking.'
      ],
      leads: '<p>The machine that could run Shor on real keys doesn’t exist, and the reason is noise. The last page gives noise its own mathematics, and uses it for a job that today’s machines can try: <a href="#/quantum/q-math-noise">noise and energy</a>.</p>',
      next: 'q-math-noise'
    },
    quiz: [
      { q: 'Which of these should you plan to replace because of quantum computers?', options: ['RSA key exchange', 'AES-256 encryption', 'SHA-256 hashes', 'Random numbers'], answer: 0, explain: 'Public-key methods built on factoring or elliptic curves fall to Shor. The others only face Grover’s square root.' },
      { q: 'What do you need to run ML-KEM?', options: ['An ordinary computer', 'A quantum computer', 'A source of photons', 'A shared Bell pair'], answer: 0, explain: 'Post-quantum cryptography is ordinary software. It resists quantum attackers, it doesn’t use qubits.' },
      { q: 'Why is changing the key exchange more urgent than changing signatures?', options: ['Traffic can be recorded today', 'Signatures use no keys', 'Key exchange is slower', 'Signatures never expire'], answer: 0, explain: 'Someone can store encrypted data now and decrypt it when the machine exists. Forging needs the machine at the time of use.' },
      { q: 'How do Ann and Ben notice Eve in BB84?', options: ['Some of their bits differ', 'The line gets slower', 'Eve’s copy is found', 'The photons change color'], answer: 0, explain: 'Eve has to guess the question. Wrong guesses disturb the qubits and cause errors in about a quarter of the kept bits.' }
    ]
  });
})();

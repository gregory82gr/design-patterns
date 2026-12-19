(function () {
  const { S, G, cls, pkg, line, small, note, T } = DPS.uk;

  const anatomy =
    pkg('pkg', 20, 20, 330, 250, 'Shop.Domain', { nameInTab: true, tw: 110 }) +
    pkg('nested', 40, 56, 140, 100, 'Orders', { ny: 40 }) + pkg(null, 195, 56, 140, 100, 'Catalog', { ny: 40 }) +
    G('members', T(110, 128, '+ Order', { cls: 'fm', a: 'middle' }) + T(265, 124, '+ Product', { cls: 'fm', a: 'middle' }) + T(265, 142, '- PriceRule', { cls: 'fm', a: 'middle' })) +
    G('contain', `<circle class="fball" cx="185" cy="226" r="9"/><path class="fu" d="M176,226 h18 M185,217 v18"/>` + T(200, 230, 'owns (containment)', { cls: 'fsm', a: 'start' })) +
    pkg('other', 470, 20, 290, 110, 'Shop.Application', { ny: 54 }) +
    G('dep', line(470, 90, 352, 90, { dash: true, end: 'open', label: '\u00ABimport\u00BB', lx: 410, ly: 84 })) +
    pkg('access', 470, 170, 290, 100, 'Shop.Infrastructure', { ny: 50 }) +
    G('dep2', line(470, 220, 352, 200, { dash: true, end: 'open', label: '\u00ABaccess\u00BB', lx: 410, ly: 226 })) +
    G('dep3', line(615, 170, 615, 132, { dash: true, end: 'open' }));

  const sol = [
    S(0, pkg('domain', 520, 150, 250, 150, 'Shop.Domain', { nameInTab: true, tw: 110 }) + pkg(null, 535, 190, 105, 70, 'Orders', { ny: 44 }) + pkg(null, 650, 190, 105, 70, 'Catalog', { ny: 44 })),
    S(1, pkg('app', 260, 150, 200, 100, 'Shop.Application', { ny: 56 }) + G('d1', line(460, 200, 520, 200, { dash: true, end: 'open' }))),
    S(2, pkg('infra', 260, 300, 200, 100, 'Shop.Infrastructure', { ny: 56 }) + G('d2', line(360, 300, 360, 252, { dash: true, end: 'open' })) + G('d3', line(460, 350, 560, 302, { dash: true, end: 'open', label: '(entities)', lx: 540, ly: 344, la: 'start' }))),
    S(3, pkg('web', 20, 200, 180, 100, 'Shop.Web', { ny: 56 }) + G('d4', line(200, 230, 260, 210, { dash: true, end: 'open' }) + line(200, 270, 260, 330, { dash: true, end: 'open' }))),
    S(4, G('cycle', line(520, 270, 460, 230, { dash: true, end: 'open', cls: 'ferr' }) + T(470, 120, '\u2717 Domain \u2192 Application would', { cls: 'fsm ferrt', a: 'start' }) + T(470, 136, 'create a cycle: not allowed', { cls: 'fsm ferrt', a: 'start' }))),
    S(5, note('rule', 20, 20, 300, 'Read the arrows as "needs":\nWeb needs Application and Infrastructure,\nInfrastructure needs Application,\neverything needs Domain.'))
  ].join('');
  const code = `
// Shop.Domain.csproj: no references at all // @domain
namespace Shop.Domain.Orders; // @domain
public sealed class Order { /* ... */ }

// Shop.Application.csproj // @app
//   <ProjectReference Include="..\\Shop.Domain" /> // @d1
using Shop.Domain.Orders; // @d1
public interface IOrderRepository { Task SaveAsync(Order o); } // @app

// Shop.Infrastructure.csproj // @infra
//   <ProjectReference Include="..\\Shop.Application" /> // @d2
//   <ProjectReference Include="..\\Shop.Domain" /> // @d3
public sealed class EfOrderRepository : IOrderRepository { /* ... */ } // @d2

// Shop.Web.csproj references Application and Infrastructure // @web,d4
builder.Services.AddScoped<IOrderRepository, EfOrderRepository>(); // @d4

// In Shop.Domain: using Shop.Application;  -> build error: no reference // @cycle`;

  DPS.figures['uml-package'] = [
    { title: 'Packages, nesting and dependencies', w: 780, h: 285, svg: anatomy,
      caption: 'A package is a namespace for model elements. In .NET it usually maps to a project (assembly) or a namespace.',
      parts: {
        pkg: ['Package', 'A package: a folder-shaped box. The name goes in the tab when the body shows contents, or in the body when it doesn\u2019t.'],
        nested: ['Nested package', 'Packages can contain packages, like nested namespaces: <code>Shop.Domain.Orders</code>.'],
        members: ['Members', 'Elements inside a package can be listed with visibility: <code>+</code> public (visible outside), <code>-</code> private (like <code>internal</code>).'],
        contain: ['Containment', 'The circle with a plus is an alternative way to draw "this package owns that element".'],
        other: ['Another package', 'A package that uses Shop.Domain.'],
        dep: ['\u00ABimport\u00BB', 'A dependency labeled \u00ABimport\u00BB: the public names of Shop.Domain become usable in Shop.Application without qualification, like a <code>using</code> directive.'],
        access: ['Shop.Infrastructure', 'Another package.'],
        dep2: ['\u00ABaccess\u00BB', '\u00ABaccess\u00BB is a private import: the names are usable inside, but not re-exported to packages that import this one.'],
        dep3: ['Plain dependency', 'An unlabeled dashed arrow: one package needs the other in some way.']
      } }
  ];
  DPS.figures['uml-package:example'] = [
    { title: 'A layered .NET solution', w: 790, h: 410, svg: sol.replace(/data-s="\d+"/g, ''),
      caption: 'Four projects with their references. The diagram shows at a glance that all dependencies point towards the domain, and that there are no cycles.',
      parts: {
        domain: 'Shop.Domain: entities and rules, split into Orders and Catalog namespaces. It depends on nothing.',
        app: 'Shop.Application: use cases and interfaces such as IOrderRepository.', infra: 'Shop.Infrastructure: EF Core implementations of the application\u2019s interfaces.',
        web: 'Shop.Web: the ASP.NET Core host; it wires everything together.',
        d1: ['Application \u2192 Domain', 'A project reference: Application uses the domain types.'], d2: ['Infrastructure \u2192 Application', 'Infrastructure implements interfaces declared in Application.'],
        d3: ['Infrastructure \u2192 Domain', 'It maps domain entities to tables.'], d4: ['Web \u2192 \u2026', 'The host references both to register services in DI.'],
        cycle: ['Cycle', 'A dependency back from Domain to Application would make a cycle. The .NET SDK refuses circular project references, and package diagrams make cycles visible before you hit the error.'],
        rule: ['Note', 'A package diagram is the quickest way to check an architecture rule such as "dependencies point inwards".']
      } }
  ];

  DPS.registerPattern({
    id: 'uml-package', kind: 'diagram', name: 'Package Diagram', section: 'uml', category: 'Structural',
    tagline: 'How the model is grouped and how the groups depend on each other.',
    learn: {
      intro: {
        text: `<p>A <strong>package diagram</strong> zooms out. Instead of individual classes it shows <em>groups</em> of them (packages) and the dependencies between the groups. In .NET a package usually means a <strong>project</strong> (an assembly) or a <strong>namespace</strong>.</p>
<p>This is the diagram for architecture conversations: which layer may use which, where the cycles are, what a new project will depend on. It is small, stable and cheap to keep up to date, so it is one of the few diagrams worth putting in a repository\u2019s README.</p>`,
        idea: 'Draw the folders, then the "needs" arrows between them. Good architectures have arrows that all point in one direction and no cycles.',
        how: ['Read each <b>folder</b>: a package, its name in the tab or the body.', 'Look inside for <b>nested packages</b> and members with visibility.', 'Follow the <b>dashed arrows</b>: the package at the tail needs the one at the head. \u00ABimport\u00BB and \u00ABaccess\u00BB say how names are brought in.', 'Look for <b>cycles</b>: two packages that need each other cannot be built, tested or released separately.'],
        principles: ['Architecture rules', 'Layering', 'Modularity', 'Onboarding']
      },
      notation: [
        ['Package', 'folder with a tab', 'a group of model elements (project, namespace)'],
        ['Nested package', 'folder inside a folder', '<code>Shop.Domain.Orders</code>'],
        ['Dependency', 'dashed line, open arrow', 'the source needs the target'],
        ['\u00ABimport\u00BB', 'labeled dependency', 'public import: like <code>using</code>, and visible to others'],
        ['\u00ABaccess\u00BB', 'labeled dependency', 'private import'],
        ['\u00ABmerge\u00BB', 'labeled dependency', 'combine the contents of two packages (rare outside UML\u2019s own spec)'],
        ['Containment', 'circle with a plus', 'the package owns the element']
      ],
      exampleTitle: 'A layered .NET solution',
      mapping: [
        ['Package <code>Shop.Domain</code>', '// a project: Shop.Domain.csproj'],
        ['Nested package <code>Orders</code>', 'namespace Shop.Domain.Orders;'],
        ['Dependency Application \u21E2 Domain', '<ProjectReference Include="..\\Shop.Domain" />'],
        ['\u00ABimport\u00BB', 'using Shop.Domain.Orders;'],
        ['Private member <code>- PriceRule</code>', 'internal sealed class PriceRule { }']
      ],
      mistakes: ['<b>Drawing classes in every package.</b> The point is to hide detail. Show only the members that explain a dependency.', '<b>Arrows in the wrong direction.</b> The arrow goes from the package that uses to the package that is used.', '<b>Ignoring cycles.</b> If the diagram shows A \u21C4 B, fix the design (move the shared type, or invert a dependency with an interface).', '<b>One package per class.</b> Packages are for grouping; too many of them are as unreadable as too many classes.'],
      whenUse: ['You discuss or document the architecture of a solution.', 'You want to enforce layering or find cycles.', 'You plan how to split a monolith into modules.'],
      whenNot: ['You need to see what happens at runtime.', 'The solution has one or two projects.'],
      dotnet: ['Visual Studio\u2019s <b>Code Map</b> and Rider\u2019s <b>Project Dependency Diagram</b> draw package diagrams of a solution.', '<b>NetArchTest</b> and <b>ArchUnitNET</b> turn the arrows into unit tests ("Domain must not depend on Infrastructure").', 'The .NET SDK refuses circular project references, which is a package-diagram rule enforced by the compiler.'],
      seenIn: [['clean', 'The .NET solution figure is a package diagram.'], ['layered', 'Each layer is a package; arrows go down.'], ['dip', 'Dependency inversion changes the direction of one package arrow.']],
      related: ['uml-class', 'uml-component', 'uml-deployment']
    },
    build: {
      intro: '<p>Draw the package diagram of a four-project solution and see the project references and <code>using</code> directives behind each arrow.</p>',
      w: 790, h: 410, svg: sol, code,
      steps: [
        { t: '<p><b>Start from the center.</b> Shop.Domain contains two nested namespaces. It has no references, so no arrow leaves it.</p>', tags: ['domain'] },
        { t: '<p><b>Add a dependency.</b> Application references Domain: a dashed arrow from the user to the used.</p>', tags: ['app', 'd1'] },
        { t: '<p><b>Infrastructure</b> needs Application (to implement its interfaces) and Domain (to map its entities).</p>', tags: ['infra', 'd2', 'd3'] },
        { t: '<p><b>The host.</b> Shop.Web references Application and Infrastructure so it can register services in dependency injection.</p>', tags: ['web', 'd4'] },
        { t: '<p><b>Spot a forbidden arrow.</b> If Domain needed Application, the two would depend on each other: a cycle. The diagram shows the mistake before the compiler does.</p>', tags: ['cycle'] },
        { t: '<p><b>State the rule.</b> All arrows point towards the domain. That single sentence is the architecture.</p>', tags: [] }
      ]
    },
    quiz: [
      { q: 'In .NET, a UML package most often corresponds to\u2026', options: ['A class with only static members', 'A project or a namespace', 'A folder of images and resources', 'A single source file'], answer: 1, explain: 'Packages group elements: assemblies or namespaces.' },
      { q: 'Which way does a dependency arrow between packages point?', options: ['From the needed package to the one using it', 'From the package that needs to the one it needs', 'From the lower layer up to the higher layer', 'In both directions when the packages share types'], answer: 1, explain: 'Tail = the user, head = what it needs.' },
      { q: 'What does \u00ABimport\u00BB resemble in C#?', options: ['A using directive', 'A project reference in the .csproj', 'Inheritance from a base class', 'An extension method'], answer: 0, explain: 'It makes the target\u2019s public names available without qualification.' },
      { q: 'Why are cycles between packages a problem?', options: ['UML has no notation for circular dependencies', 'They can no longer be built, tested or released separately', 'They make the diagram too large to print', 'The compiler refuses namespaces that reference each other'], answer: 1, explain: 'A cycle fuses the packages into one unit. .NET refuses circular project references.' },
      { q: 'Which tool can turn package rules into unit tests?', options: ['NetArchTest / ArchUnitNET', 'Roslyn analyzers with EditorConfig', 'Swagger / OpenAPI', 'Coverlet'], answer: 0, explain: 'Architecture test libraries check dependencies between namespaces and assemblies.' }
    ]
  });
})();

# Binders & Messaging

[中文](binder.zh.md)

[toc]

A **binder** describes data dependencies and how to calculate a value. Applying one to a supported element parameter or component control key creates a reactive subscription through the **messenger** (broker) system. Reading a binder through [`props`](./jaml-format.md#props) instead resolves its current value on demand; that getter does not itself create a subscription. Keep prop alias chains acyclic: a same-name alias does not implicitly jump to outer data. See [self-referencing aliases](./jaml-format.md#avoid-self-referencing-aliases).

---

## Binding lifecycle

For a non-virtual component in the corrected development runtime:

1. **Prepare.** JAML separates literal parameters from bindings, resolves prop aliases to their underlying data keys, and prepares watchers. A compiled binder contains dependency keys and an evaluation function; compilation alone does not subscribe. At the end of component construction, logical `showIf`, `buildIf` and bound `ref` subscriptions activate even if a lazy viewport defers the element. They use available data and remain subscribed for later initial Model data. Keep these binder callbacks independent of DOM; their element may not exist.
2. **Build.** `onbeforebuild` runs, the element is created, and component accessors such as `props` and `vars` are installed. `onafterbuild` runs at this point, before parameter application and the remaining build tasks. Use `this.props.key` here; the direct `this.element.key` shortcut for custom props may not exist yet.
3. **Activate.** Parameters are applied and build tasks install the non-conflicting custom-property bridges, then activate the remaining element bindings and user watchers. Logical bindings already active from construction are not subscribed twice. Generated parameter bindings normally request synchronous initialization from available data. User-declared watchers default to `init: false`. Initial evaluation can therefore happen before mounting, but a setter may defer its visible effect until the element initializes.
4. **Render.** JAML renders children and runs `onbeforerender` before requested insertion. Connection initializes the element and invokes `oninit` and `onmount`. Under normal asynchronous scheduling, `onafterrender` is queued; it completes only if the render finished and is still current. Destruction, a newer render or element replacement invalidates the older completion. In synchronous runtime mode it runs after that component's own render/attachment step, possibly into a parent that is still detached. Neither mode makes it a barrier for promise-valued bindings, debounced updates, remote data, deferred children, browser layout/paint or animation completion. A completed render can still be hidden, detached or have zero geometry. [`jam.basicallyStable`](../utils.md#jambasicallystableel) is a separate helper with limited waits, not a universal readiness barrier.
5. **Update.** Publications to subscribed keys re-evaluate bound parameters. Watcher callbacks may be debounced; do not assume that writing state immediately updates every element. Prop getters resolve when read, and assigning a literal prop does not publish a change. Reading a prop in arbitrary JavaScript does not register a reactive dependency.
6. **Dispose.** Destroying a component unsubscribes its watchers and disposes its children. Queued watcher callbacks check whether the subscription is still active. Promise-valued parameter applications also check that their target/update is still current before applying a result; this ignores obsolete results rather than cancelling the promise.

> **Development compatibility:** The early logical-binding activation, render-completion guards and option-readiness handling described here require the updated runtime. Older 1.6.0 bundles may not contain these fixes; verify the runtime used by the consuming application.

The [targeted scroll preparation helper](../utils.md#targeted-lazy-scroll-preparation) owns a narrower native readiness wait for publication, logical controls and deferred reveal. It can be awaited immediately after a reveal/page state write. That contract does not turn render completion, repaint waits or `basicallyStable` into general binding barriers.

For incoming option-value messages, the runtime waits for option readiness and then checks whether the update still belongs to the current element/component. A newer message supersedes an older pending message; destruction or element replacement invalidates it. Current readiness/application failures are reported, while obsolete failures are ignored. Ordinary input messages still apply synchronously. This protects message-driven updates; it does not make every direct element write a superseding message.

The component hooks use component/model access; element hooks and watcher callbacks use the element. See [hook contexts](./jaml-format.md#this-context-reference) and [props read/write behavior](./jaml-format.md#props). A native input's single-key `value` binding also wires the reverse publication path; a computed prop or expression is not automatically two-way.

---

## Brokers

**Key:** `broker` — **Type:** `string | IBroker`

Attach a named message broker to this model. Brokers are the message bus that creates shared state between models, components and watchers.

**How it works:** a broker is a named pub/sub channel identified by a string ID. Any model that specifies the same broker ID shares the same data store and receives each other's publications automatically. The ID is purely a string label — there is no registration step.

```javascript jaml-playground
export default [
    {
        type: 'container',
        broker: 'dashboard',
        vars: { activeTab: 'overview' },
        components: [
            {
                type: 'buttongroup-radio',
                cap: 'Tabs',
                valueKey: 'activeTab',
                data: [
                    { name: 'Overview', value: 'overview' },
                    { name: 'Detail', value: 'detail' }
                ]
            }
        ]
    },
    {
        type: 'container',
        broker: 'dashboard',
        styles: ['css(width:20rem;height:15rem;)'],
        childStyles: ['size.fullsize', 'layout.overflow(hidden)'],
        components: [
            {
                type: 'chart-pie',
                cap: 'Revenue by Category',
                styles: [, 'animation.entry.fromleft', 'animation.exit.toleft'],
                showIf: '{{activeTab}} === "overview"',
                data: [
                    ['Category', 'Revenue'],
                    ['Software', 4500],
                    ['Hardware', 2500],
                    ['Services', 1500]
                ]
            },
            {
                type: 'table',
                cap: 'Transaction Details',
                styles: ['table.stripy', 'animation.entry.fromright', 'animation.exit.toright'],
                showIf: '{{activeTab}} === "detail"',
                data: [
                    { date: '2024-03-01', client: 'Acme Corp', amount: '$1,200', status: 'Paid' },
                    { date: '2024-03-02', client: 'Global Tech', amount: '$850', status: 'Pending' },
                    { date: '2024-03-03', client: 'Starlight Inc', amount: '$2,100', status: 'Paid' },
                    { date: '2024-03-04', client: 'Nexus Ltd', amount: '$450', status: 'Overdue' }
                ]
            }
        ]
    }
];
```

**Built-in public brokers:**

| Broker ID | Type           | Description                                                                                                                     |
| --------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `mango`   | In-memory      | Default in-page pub/sub. Fast, ephemeral. Most common.                                                                          |
| `milo`    | LocalStorage   | Persists across page refreshes. Shared across tabs via storage events.                                                          |
| `miso`    | SessionStorage | Persists for the browser session. Cleared when the tab closes.                                                                  |
| `mayo`    | PostMessage    | Cross-frame / cross-window messaging via `postMessage` (`format: 'structured'` by default).                                     |
| `page`    | Alias          | Resolves to the broker of the current route (`rambutan.currRoute.broker`). Useful for page-scoped state in a router-driven app. |

**Cross-window bridging, wire `format`, and RPC:**

For cross-frame or cross-window apps (including an embedded iframe talking to a host), prefer a **dedicated `PostMessenger`** over sharing global `mayo` when you need origin/source isolation, multiple docked iframes, or topic scoping:

```javascript
const broker = new jam.BacuriBroker('host-dock');
const dock = broker.newPostMessenger({
    idSuffix: 'dock-1',
    allowedOrigins: ['https://app.example.com'],
    allowedSources: [iframe.contentWindow],
    responderTopics: [/^app\.bridge\./],
    messageConfig: { prefix: 'app-bridge', format: 'structured' }
});

// Inside the embedded iframe:
const child = new jam.BacuriBroker('embedded').newPostMessenger({
    idSuffix: 'child-1',
    allowedOrigins: ['https://host.example.com'],
    messageConfig: { prefix: 'app-bridge', format: 'structured' }
});

child.respond('app.bridge.describe', ({ scope }) => ({ scope, ready: true }));
await child.bridge({ window: window.parent, origin: 'https://host.example.com' }, { topicsToBridge: [/^app\.bridge\./], timeoutMs: 5000, retries: 5, retryIntervalMs: 250 });

// From the host:
const info = await dock.request('app.bridge.describe', { scope: 'form' }, { timeoutMs: 3000 });
```

-   **Wire `format` (`messageConfig.format`):**
    -   `'structured'` (**default on `PostMessenger` / `mayo`**): sends a tagged envelope over native `postMessage` Structured Clone (`Date`, `RegExp`, `Map`, `Set`, `undefined`, shared references, cycles, sparse arrays, and nested objects/arrays — including alongside managed reactive state). Avoids stringification, XOR obfuscation, and expression evaluation, so it is fast and compatible with strict CSP (`unsafe-eval` not required). Payloads must be structured-cloneable (no functions).
    -   `'json'` (**default on `WebSocketMessenger`**): serializes envelopes with `JSON.stringify` / `JSON.parse` without expression evaluation.
    -   `'legacy'`: retains the older literal-serialization + XOR/custom `encode`/`decode` string wire format. Inferred automatically when custom `encode`/`decode` callbacks are provided without `format`. Set `messageConfig: { format: 'legacy' }` explicitly when migrating an existing project that must communicate with an older Jam-UI peer still speaking the legacy `mayo` wire format.
-   **Origin & topic boundaries:** Use `allowedOrigins` (`string | RegExp | (origin, event) => boolean`) and `allowedSources` (`Window | (source, event) => boolean`) to isolate concurrent iframes and reject untrusted senders before decoding. Both `topicsToBridge` (requester) and `responderTopics` (responder) accept exact strings, `RegExp`s, or predicate functions.
-   **Bridge retries & teardown:** Pass `{ timeoutMs, retries, retryIntervalMs }` to `bridge()` when the target iframe boots asynchronously; timeouts and `unbridge()` reset bridge state cleanly so later retries succeed. `PostMessenger` tears down synchronously on `pagehide`/`beforeunload`, and manual `destroy()` detaches all listeners.
-   **RPC (`request` / `respond`):** `respond(topic, handler)` returns a disposer; `request(topic, payload?, { timeoutMs?, localOnly? })` returns a Promise without storing values in the broker's `DataStore` or suppressing repeated identical payloads. Errors thrown by handlers propagate `message`, `name`, and `code`.

These are globally available without any setup:

```javascript jaml-playground
export default {
    type: 'input-color',
    value: jam.accolor,
    cap: 'Accent Color',
    valueKey: 'jam-accolor@milo'
};
```

```javascript jaml-playground
export default {
    type: 'wrapper',
    cap: 'Refresh the page to see the changes',
    broker: 'miso',
    // session-scoped state: survives page refreshes within the tab
    components: [
        { type: 'input', cap: 'User', value: '{{sessionUser.name}}', placeholder: 'Enter username' },
        { type: 'input', cap: 'Email', value: '{{sessionUser.email}}', placeholder: 'Enter email' }
    ]
};
```

**Scoped broker with `scopeBroker` and `@scope`:**

Set `scopeBroker: true` on a Model to create a broker scoped to that component subtree. Descendants use `@scope` to reference the nearest scoped ancestor's broker — useful for self-contained widgets that should not leak state to the global broker namespace.

```javascript jaml-playground
export default {
    type: 'container',
    components: [
        {
            type: 'wrapper',
            cap: 'Widget A',
            scopeBroker: true,
            vars: { active: false },
            components: [
                { type: 'switch', cap: 'Active', valueKey: 'active' },
                {
                    type: 'indicator',
                    cap: 'Status',
                    // Resolves "active" from nearest scopeBroker ancestor
                    value: '{{active@scope}}'
                }
            ]
        },
        {
            type: 'wrapper',
            cap: 'Widget B',
            scopeBroker: true,
            vars: { active: true },
            components: [
                {
                    type: 'indicator',
                    cap: 'Status',
                    value: '{{active@scope}}' // reads from Widget B's own scoped broker
                }
            ]
        }
    ]
};
```

---

### `msgFormat`

**Type:** `{ msgKey: string, valueKeys?: string[] }`

On click, collect form data and publish it to a message key. Used for CTA buttons that broadcast form results without an HTTP request. `msgKey` supports the `key@broker` syntax to publish to a specific broker. If `valueKeys` is provided, only the specified keys will be collected and published.

```json
{
    "type": "button",
    "cap": "Confirm",
    "msgFormat": { "msgKey": "formResult", "valueKeys": ["name", "email"] }
}
```

This is equivalent to:

```javascript
cmpt.msgr.pub('formResult', { name: 'Alice', email: 'alice@example.com' });
```

---

## Watchers

### `watchers`

**Type:** `Watcher[] | { [key: string]: Function }`

Subscribe to reactive data key changes. The callback receives `(value, data)`. Inside a watcher callback, `this` refers to the **element**.

```javascript jaml-playground
export default {
    type: 'container',
    vars: { score: 50 },
    components: [{ type: 'input-number', cap: 'Score', value: '{{score}}', placeholder: 'Enter score' }],
    watchers: [
        {
            key: 'score',
            callback: function (value) {
                nutmeg.info(`Score changed to ${value}`, { id: 'score' });
            },
            debounce: 200
        }
    ]
};
```

**Object shorthand:**

```javascript jaml-playground
export default {
    type: 'container',
    vars: { score: 88, user: { name: 'Alice', role: 'student' } },
    components: [
        { type: 'input', cap: 'Name', value: '{{user.name}}', placeholder: 'Enter name' },
        { type: 'input-number', cap: 'Score', value: '{{score}}', placeholder: 'Enter score' }
    ],
    watchers: {
        score: function (value) {
            nutmeg.info(`Score: ${value}`, { id: 'score' });
        },
        'user.name': function (value) {
            nutmeg.info(`Name: ${value}`, { id: 'username' });
        }
    }
};
```

**Multi-key watcher** — fire a single callback when _any_ of the listed keys change:

```javascript jaml-playground
export default {
    type: 'container',
    vars: { width: 12, height: 12 },
    components: [
        { type: 'input-number', cap: 'Width', value: '{{width}}', unit: 'm', placeholder: 'Enter width' },
        { type: 'input-number', cap: 'Height', value: '{{height}}', unit: 'm', placeholder: 'Enter height' }
    ],
    watchers: [
        {
            keys: ['width', 'height'],
            callback: function (width, height) {
                // all watched values passed as positional arguments
                nutmeg.info(`Area: ${width * height} m²`, { id: 'area' });
            },
            debounce: 400
        }
    ]
};
```

**Cross-broker watcher with `@broker`** — watch a key from a named broker rather than the local one. Use `@scope` to target the nearest scoped ancestor:

```javascript
export default {
    type: 'container',
    broker: 'shared',
    watchers: [
        {
            key: 'selectedItem@shared', // watch "selectedItem" in broker "shared"
            callback: function (item) {
                this.getElement('detail').value = item?.label ?? '—';
            },
            init: true
        }
    ]
};
```

By default (including `debounce: 0`), publications coalesce into the latest pending callback without postponing an already queued delivery. Single-key watchers schedule a zero-delay timer and, when available, an animation frame: whichever runs first delivers once and cancels the other. Multiple-key watchers use a 20 ms timer and read current values in key order when delivered. Continuous updates can therefore render progressively before input stops, including at a rendering opportunity when other tasks delay timers. These are scheduling delays, not real-time deadlines; browser throttling and other work can delay execution.

Set a positive `debounce` to wait for that many milliseconds of quiet after the latest publication. Pending callbacks are canceled when their subscription or component is destroyed. Hidden or detached live components remain subscribed; the timer remains available when animation frames are absent or suspended. There is no guaranteed ordering against unrelated timers or animation frames. User callback promises are not serialized or automatically canceled by the watcher.

**Watcher fields:**

| Field      | Type                            | Description                                                                                                                                               |
| ---------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `key`      | `string`                        | Reactive key to watch. Supports `key@broker` syntax                                                                                                       |
| `keys`     | `string[]`                      | Watch multiple keys; callback receives values in same order                                                                                               |
| `callback` | `Function`                      | Called with `(value, data)` on change                                                                                                                     |
| `init`     | `boolean \| 'sync' \| 'manual'` | Default `false`; `true` schedules an initial callback for available data, `'sync'` runs it synchronously, and `'manual'` skips it while still subscribing |
| `once`     | `boolean`                       | Unsubscribe after first call                                                                                                                              |
| `debounce` | `number`                        | Debounce delay in ms                                                                                                                                      |

---

### `valueWatcher` / `stateWatcher` / `dataWatcher`

**Type:** `string`

Shorthand watchers that automatically set the element's `value`, `state`, or `data` when a key changes. Supports the `key@broker` syntax. `dataWatcher` targets native option/data consumers (including table and chart); it is not a generic assignment to every element. See the [shared `data` owner](state-and-data.md#shared-data-owner) for one producer and multiple consumers.

Omitting `valueWatcher` defaults it to `valueKey`. An explicit `valueWatcher: ''` disables that shorthand watcher, retaining `valueKey` publication and form collection; a separate `value` binder still works. See [combining a bound value with a form field](jaml-format.md#valuekey).

```json
{
    "type": "progress",
    "cap": "Loading",
    "valueWatcher": "loadProgress"
}
```

```json
{
    "type": "select",
    "cap": "Options",
    "dataWatcher": "optionList"
}
```

---

## Runtime data and authored definitions

JAML definitions are trusted application code. Authored `vars` initializers, parameter bindings and props can deliberately interpret binder syntax; nested objects and arrays in an initializer can contain bindings too. Do not paste an external record into those authored positions and assume every string stays literal.

Use per-key writes to `model.vars`, `Object.assign(model.vars, record)`, or the existing model data/broker path for runtime data. Binder-looking strings stay data and update existing authored bindings without a second binder compilation. Writing through an existing authored prop alias also reaches that data path; assigning a new unaliased prop is still editing a declaration. Whole `model.vars = {...}` assignment is not a dictionary-replacement API.

To populate external data before first render, either initialize placeholder keys (such as `null`) in the authored `vars` object and assign the external record inside `oninit()`, or construct the model, write through its `vars` proxy, then render. Static `vars` object literals compile `{{...}}` strings as binders at definition time, whereas runtime `this.vars` / `model.vars` assignments keep binder-looking strings literal.

```javascript
// Declarative JAML option: keep static vars empty/null and assign external records in oninit().
const rowCard = (externalRecord) => ({
    type: 'container',
    vars: { record: null },
    oninit() {
        this.vars.record = externalRecord;
    },
    components: [{ type: 'label', cap: jaml.var('record.title', (text) => document.createTextNode(String(text ?? ''))) }]
});
```

This imperative example assumes a connected `#app` host and an initialized Jam-UI runtime:

```javascript
const model = new jam.Model({
    type: 'container',
    components: [
        { type: 'input', value: '{{report.title}}' },
        { type: 'label', cap: jaml.var('report.title', (text) => document.createTextNode(String(text ?? ''))) }
    ]
});
model.vars.report = { title: '<b>External {{text}}</b>' };
model.render(document.querySelector('#app'));
```

### Reactive proxy identity and in-place reconciliation

Nested plain objects and arrays managed under `model.vars` reconcile in-place through reactive proxies. When a parent map or object is reassigned with updated fields (for example `model.vars.reports = { [id]: nextReport }`), the reactive proxy at `model.vars.reports[id]` can keep the exact same object reference (`===`) while its nested leaf properties update in place.

Because proxy identity stays stable across in-place reconciliation, avoid memoizing derived results in a `WeakMap` keyed by a reactive proxy object or assuming `prevProxy === nextProxy` means no leaf fields changed. Instead, key or validate caches by extracted scalar values (such as identifiers, versions, or presentation fields) and return a cached plain projection only when those values match:

```javascript
const rowsById = new Map();
const sameSummary = (cached, items) => cached.length === items.length && cached.every((row, i) => row.id === items[i].id && row.label === items[i].label);

// Inside a computed binder watching a shared map:
const projectRows = (reports, id) => {
    const _items = reports?.[id]?.items ?? [];
    const _cached = rowsById.get(id);
    if (_cached && sameSummary(_cached, _items)) {
        return _cached;
    }
    const _next = _items.map((item) => ({ id: item.id, label: item.label }));
    rowsById.set(id, _next);
    return _next;
};
```

Computed binders (`jaml.var()` with a transform callback, multi-key binders, and expression binders) skip redundant element parameter writes when they return the same primitive or unchanged cached reference, while still re-applying updates when a returned reactive proxy subtree mutates in place.

Data interpretation and display interpretation are separate. An input value is text, while a caption string may be interpreted as HTML. For literal caption content, return a `Text` node or an Element populated through `textContent`; see [slot content and literal text](../JAM-UI/JAM-UI.md#slot-content-and-literal-text) for runtime compatibility. `noBinder` and `jaml.pre()` do not sanitize HTML.

An async authored binding ignores obsolete results under its [lifecycle contract](#binding-lifecycle). Independent request callbacks that later assign `model.vars.key` still use arrival order; the application owns request cancellation or version checks.

---

## Binder syntax

Supported element parameters and component control keys (such as `showIf` and `buildIf`) accept the binder forms below. Their subscriptions re-evaluate and re-apply the parameter when referenced keys publish changes. The same syntax in `props` follows its [read-time resolution contract](./jaml-format.md#props); arbitrary strings and object fields are not universally reactive.

---

### Variable binder: `'{{key}}'`

The simplest form. Resolves to the value of `key` in `vars`. Supports top-level keys, dot-paths, and numeric array indices.

```javascript jaml-playground
export default {
    type: 'container',
    vars: { user: { name: 'John', theme: 'red', scores: [95, 80, 72] } },
    components: [
        { type: 'input', cap: 'Name', value: '{{user.name}}', placeholder: 'Enter name' }, // dot-path
        { type: 'input-color', value: '{{user.theme}}' }, // top-level key
        { type: 'indicator', cap: 'Top Score', value: '{{user.scores.0}}' } // array index
    ]
};
```

When the binder targets the `value` param it creates a **two-way binding**: the element publishes back to the same key when its value changes, and incoming key changes update the element. This only applies to a single variable binder — placeholder and expression binders do not create two-way binding.

```javascript jaml-playground
export default {
    type: 'container',
    vars: { name: '' },
    components: [
        { type: 'input', cap: 'Name', value: '{{name}}', placeholder: 'Enter name' }, // two-way
        { type: 'indicator', cap: 'Preview', value: '{{name}}' } // one-way display
    ]
};
```

A single-variable `value` binder already owns two-way editing. Adding `valueKey` is supported when form collection or additional publication is needed; the same key duplicates messaging wiring, while a different key adds a second inbound source by default. Read the [valueKey composition contract](jaml-format.md#valuekey) to choose the intended owner and watcher behavior.

---

### Placeholder binder

A string where the `{{key}}` placeholders form a valid JavaScript expression (operators, comparisons, method calls). Expressions run as JavaScript and must be authored by trusted application code. Reacts whenever any referenced key changes.

> If the string contains literal text around `{{}}` (e.g. `'Hello {{name}}'`), it can't be a valid expression — that falls through to the [string template fallback](#string-template-fallback-not-recommended).

```javascript jaml-playground
export default {
    type: 'container',
    vars: { score: 75, maxScore: 100 },
    components: [
        { type: 'input-number', cap: 'Score', value: '{{score}}' },
        { type: 'input-number', cap: 'Max', value: '{{maxScore}}' },
        {
            type: 'indicator',
            cap: 'Grade',
            // Derived from the current score and maximum
            value: '{{score}} / {{maxScore}}'
        }
    ]
};
```

This is the most common binder form — it handles comparisons, method calls, concatenation, and fallbacks:

<!-- prettier-ignore -->
```javascript
buildIf: '{{showMode}} === 3'                    // comparison
cap: '{{node.branches}}.length + "branches"'         // method call + concatenation
value: '{{branch.condition}} || "condition not set"'      // logical OR fallback
cap: '{{node.nodeType}}.toUpperCase()'            // method chain
```

Each `{{key}}` acts as a JS variable in the expression body, not a string replacement. `'{{a}} + {{b}}'` evaluates numerically as `a + b`, not as string concatenation.

```javascript jaml-playground
export default {
    type: 'wrapper-vertical',
    cap: 'Student Assessment',
    vars: { score: 75, maxScore: 100, passThreshold: 0.6 },
    components: [
        { type: 'input-number', cap: 'Points Earned', value: '{{score}}', placeholder: 'Enter score', rules: { min: 0, max: '{{maxScore}}' } },
        { type: 'input-number', cap: 'Total Possible', value: '{{maxScore}}', placeholder: 'Enter max' },
        { type: 'input-range', cap: 'Pass Threshold', value: '{{passThreshold}}', min: 0, max: 1, step: 0.01 },
        {
            type: 'indicator',
            cap: 'Final Grade',
            formatter: 'v=>v.toFixed(2)',
            value: '{{score}} / {{maxScore}}', // evaluates to: score / maxScore
            unit: 'points',
            state: '{{score}} / {{maxScore}} >= {{passThreshold}} ? "success" : "danger"',
            states: {
                success: { icon: '🎉', color: 'green' },
                danger: { icon: '🚫', color: 'red' }
            }
        }
    ]
};
```

Each `{{key}}` acts as a JS variable in the expression body, not a string replacement. `'{{a}} + {{b}}'` evaluates numerically as `a + b`, not as string concatenation.

---

### Expression binder: `'{{ expression }}'`

Wrap an entire JavaScript expression inside a **single** `{{` … `}}` pair that covers the whole string. The parser scans the expression for top-level `vars` keys and subscribes to them automatically.

```javascript jaml-playground
export default {
    type: 'wrapper-vertical',
    vars: { radius: 5 },
    components: [
        { type: 'input-number', cap: 'Radius', value: '{{radius}}', placeholder: 'Enter radius' },
        { type: 'indicator-number', cap: 'Area', value: '{{ Math.PI * radius * radius }}' },
        { type: 'indicator', cap: 'Larger?', value: '{{ radius > 10 ? "Yes" : "No" }}' }
    ]
};
```

```javascript jaml-playground
export default {
    type: 'container',
    vars: { items: 'abcdefg'.split(''), selected: 1 },
    components: [
        { type: 'input-number', cap: 'Selected Index', min: 0, max: '{{items.length - 1}}', value: '{{selected}}', placeholder: 'Enter index (0, 1, 2)' },
        {
            type: 'indicator',
            // "items" and "selected" are both top-level keys — detected automatically
            value: '{{ items[selected] }}'
        }
    ]
};
```

**Constraints:**

-   Only **top-level** keys in `vars` are detected as reactive dependencies. Dot-paths inside the expression (e.g. `foo.bar`) are not individually tracked — `foo` is subscribed and you access `.bar` inside the expression.
-   Identifier names inside the expression that collide with a top-level key will be treated as that var's value. Avoid using variable names, object literals, or function names that match your top-level keys.

---

### `jaml.var()`: programmatic binder

`jaml.var()` is the JS-first binder builder. Use it when the reactive logic is too complex for a string expression, or when you need a strongly-typed, refactor-friendly alternative to the string forms.

```typescript signature
// Signatures
jaml.var(key: string)                    // single-key binding, same as '{{key}}'
jaml.var(key1, key2, ..., fn: Function)  // key(s) with transform
```

**Single key** — identical in behaviour to `'{{key}}'`, including two-way binding on `value`:

```javascript jaml-playground
export default {
    type: 'container',
    vars: { isReadOnly: false, theme: { accent: 'blue' } },
    components: [
        { type: 'switch', cap: 'Read Only', valueKey: 'isReadOnly' },
        { type: 'input-color', cap: 'Accent Color', value: '{{theme.accent}}' },
        {
            type: 'button',
            cap: 'Random',
            styles: ['auto.colored'],
            disabled: jaml.var('isReadOnly'), // same as '{{isReadOnly}}'
            color: jaml.var('theme.accent'),
            onclick() {
                this.vars.theme.accent = jam.color('random');
            }
        }
    ]
};
```

**Key(s) with a transform** — pass one or more key strings as leading arguments, then a callback as the final argument. The callback receives the current values of those keys in order and its return value is applied as the param. Reacts whenever any of the subscribed keys changes.

```javascript jaml-playground
export default {
    type: 'container',
    vars: { score: 75, maxScore: 100 },
    components: [
        { type: 'input-number', cap: 'Score', value: '{{score}}', placeholder: 'Enter score' },
        { type: 'input-number', cap: 'Max Score', value: '{{maxScore}}', placeholder: 'Enter max score' },
        {
            type: 'indicator',
            cap: 'Percentage',
            value: jaml.var('score', 'maxScore', (score, maxScore) => {
                if (maxScore === 0) {
                    return 'N/A';
                }
                return ((score / maxScore) * 100).toFixed(1) + '%';
            })
        }
    ]
};
```

Use this form whenever the transform requires branching, helper calls, or anything that cannot be expressed cleanly as a single expression string.

**`this` in the transform** — write the callback as a `function` to receive the component as `this`; `this.element` is its element. The transform can then set the element's state while returning the bound value. `valueStates` derives the same state declaratively; both are author choices. The transform also decides what an empty value means, whereas the `valueStates` predicates below also run on a cleared number input's `null`, where `value < 60` is true.

```javascript jaml-playground
export default {
    type: 'container',
    vars: { score: 43 },
    components: [
        { type: 'input-number', cap: 'Score', value: '{{score}}' },
        {
            type: 'indicator',
            cap: 'Score',
            value: jaml.var('score', function (score) {
                if (score == null) {
                    this.element.resetState();
                } else {
                    this.element.state = score >= 60 ? 'pass' : 'failed';
                }
                return score;
            }),
            descStyles: {
                ':scope[state=pass]': ['color(success)'],
                ':scope[state=failed]': ['color(error)']
            }
        },
        {
            type: 'indicator',
            cap: 'Score',
            value: '{{score}}',
            valueStates: { pass: (value) => value >= 60, failed: (value) => value < 60 },
            descStyles: {
                ':scope[state=pass]': ['color(success)'],
                ':scope[state=failed]': ['color(error)']
            }
        }
    ]
};
```

---

### Cross-Broker binding

**Cross-broker binding with `@`:**

Append `@broker` inside any binder string to subscribe to a key on a different broker instead of the local one.

```javascript jaml-playground
export default [
    {
        type: 'container',
        broker: 'shared',
        vars: { count: 0 },
        components: [{ type: 'input-number', cap: 'Shared Count', value: '{{count}}', placeholder: 'Enter count' }]
    },
    {
        type: 'container',
        components: [
            {
                type: 'indicator',
                cap: 'Shared Counter',
                value: '{{count@shared}}' // reads "count" from broker "shared"
            }
        ]
    }
];
```

Multi-key binders (expression binders, expression binders, and `jaml.var()`) can mix keys from **different brokers** in a single expression. Each `key@broker` pair subscribes to its own broker independently — the binder re-evaluates whenever any of them changes.

```javascript jaml-playground
export default [
    {
        type: 'container',
        broker: 'shared',
        vars: { role: 'user' },
        components: [{ type: 'input', cap: 'Role (shared)', value: '{{role}}', placeholder: 'Enter role' }]
    },
    {
        type: 'container',
        broker: 'milo',
        components: [{ type: 'input', cap: 'Plan (milo)', value: '{{plan}}', placeholder: 'Enter plan' }]
    },
    {
        type: 'container',
        components: [
            {
                type: 'indicator',
                cap: 'Access',
                // multi-placeholder: re-evaluates when "role" on "shared" OR "plan" on "milo" changes
                value: '{{role@shared}} + " / " + ({{plan@milo}} || "free")'
            }
        ]
    }
];
```

```javascript jaml-playground
export default [
    {
        type: 'container',
        broker: 'shared',
        vars: { online: false },
        components: [{ type: 'switch', cap: 'Online (shared)', valueKey: 'online' }]
    },
    {
        type: 'container',
        broker: 'milo',
        vars: { activated: false },
        components: [{ type: 'switch', cap: 'Activated (milo)', valueKey: 'activated' }]
    },
    {
        type: 'container',
        components: [
            {
                type: 'indicator',
                cap: 'Status',
                // jaml.var() — same multi-broker semantics
                value: jaml.var('online@shared', 'activated@milo', (online, activated) => {
                    return online && activated ? 'active' : 'inactive';
                })
            }
        ]
    }
];
```

Keys without an `@` suffix always subscribe to the local broker. Use `@scope` to target the nearest ancestor with `scopeBroker: true`. Local and cross-broker keys can be freely mixed in one binder.

---

### Compound binder object (recursive binding)

A plain object value can act as a **compound binder** — each leaf value can itself be any binder form. When _any_ bound key in the object changes, the entire object is re-evaluated and re-applied as a whole. This is designed for params that accept structured objects: `attrs`, `style` (the inline CSS object, not the `styles` array), `rules`, `states` and URL request objects.

```javascript jaml-playground
export default {
    type: 'container',
    vars: { user: { role: 'admin', status: 'active' }, theme: { bg: 'lightblue', fg: 'darkblue' } },
    components: [
        { type: 'input', cap: 'Role', value: '{{user.role}}', placeholder: 'Enter role' },
        { type: 'input', cap: 'Status', value: '{{user.status}}', placeholder: 'Enter status' },
        { type: 'input-color', cap: 'Background', value: '{{theme.bg}}' },
        { type: 'input-color', cap: 'Foreground', value: '{{theme.fg}}' },
        {
            type: 'label',
            cap: 'Inspect my DOM attributes and inline styles',
            attrs: {
                'data-role': '{{user.role}}',
                'data-status': '{{user.status}}'
            },
            style: {
                background: '{{theme.bg}}',
                color: '{{theme.fg}}'
            }
        }
    ]
};
```

```javascript jaml-playground
export default jaml.wrapper(
    { styles: [Styles.layout.autoalign] },
    [
        jaml.indicator('Orbit Spinner', {
            styles: [
                'css(position:relative;width:100%;height:10rem;border-radius:1rem)',
                'css(backgroundColor:{{bg}})',
                Styles.layer.spinner.orbit({
                    spin: '{{spin}}',
                    css: { aspectRatio: '1 / 1', width: 'auto', zIndex: 1 },
                    sphereColor: '{{fg}}',
                    duration: '{{duration}}',
                    sphereCount: '{{count}}'
                })
            ]
        }),
        jaml.input.number('Orbit Count', '{{count}}', { min: 0, unit: 'orbit(s)' }),
        jaml.input.number('Spin Duration', '{{duration}}', { min: 0, step: 500, unit: 'ms' }),
        jaml.switch('Spin Animation', '{{spin}}'),
        jaml.input.color('Sphere Color', '{{fg}}'),
        jaml.input.color('Background Color', '{{bg}}')
    ],
    {
        vars: {
            fg: jam.colorSet[2].css(),
            bg: jam.ac[3](1, 0.5, jam.lumiO(44)),
            duration: 2000,
            spin: true,
            count: 3
        }
    }
);
```

---

### String template fallback (not recommended)

If a string mixes literal text with `{{key}}` placeholders — e.g. `'abc{{foo}}def'` — the parser cannot evaluate it as a plain JS expression and falls back to resolving it as a template literal: ``'`abc${{{foo}}}def`'``.

```javascript jaml-playground
export default {
    type: 'container',
    vars: { name: 'John' },
    components: [
        { type: 'input', cap: 'Name', value: '{{name}}', placeholder: 'Enter name' },
        {
            type: 'indicator',
            value: 'Hello {{name}}!'
            // resolved as: `Hello ${name}!`  →  "Hello John!"
        }
    ]
};
```

This works, but it is easy to write by accident and the fallback behaviour can be surprising. Prefer an explicit placeholder or expression binder instead.

---

### `jaml.pre()` — preserve a value from binding

For an ordinary element parameter that must retain `{{` and `}}` literally, wrap its value with `jaml.pre()`. The parameter resolver unwraps that preserve marker without inspecting the payload for binder syntax.

```typescript signature
jaml.pre(value: any): () => value
```

```javascript jaml-playground
export default {
    type: 'container',
    vars: { name: 'Alice', score: 100 },
    components: [
        { type: 'input', cap: 'Name', value: '{{name}}', placeholder: 'Enter name' },
        { type: 'input-number', cap: 'Score', value: '{{score}}', placeholder: 'Enter score' },
        // Without jaml.pre, this would be parsed as a binder for key "name"
        { type: 'indicator', cap: 'Binder', value: jaml.pre('{{name}}') },
        // Useful when passing a raw template string to a custom renderer
        { type: 'code', cap: 'Template string', value: jaml.pre('Hello {{name}}, your score is {{score}}'), lineWrapping: true }
    ]
};
```

`jaml.pre()` accepts objects, arrays and numbers as well as strings; one outer wrapper preserves nested parameter data. It is not a universal data container: `vars: { report: jaml.pre(raw) }` currently stores the wrapper function instead of exposing `raw` as a reactive data branch. Use [runtime vars writes](#runtime-data-and-authored-definitions) for initial and later external data. Preservation prevents binder interpretation, not a later setter's intentional HTML processing.

---

### `noBinder`

**Type:** `boolean`

Disable binder interpretation in this component subtree. The updated development runtime carries the boundary through deep and later-created descendants, nested models and generated loop children; descendant `noBinder: false` cannot reopen it. Prop reads and writes keep implicit aliases and computed declarations literal within the boundary. Reading an inherited declaration outside that boundary retains its normal binding behavior.

This does not disable trusted callbacks, methods, explicit loop structure or other parameter processing. Literal binder syntax may still reach an HTML-capable setter. `noBinder` is neither HTML sanitization nor an executable-code sandbox.

> **Development compatibility:** Older 1.6.0 bundles may apply `noBinder` only locally or at the root and may still interpret implicit prop aliases. Verify the consuming runtime before relying on inherited subtree behavior.

```javascript jaml-playground
export default {
    type: 'container',
    noBinder: true,
    components: [
        {
            type: 'code',
            // This is NOT evaluated as a binder; the brackets render literally.
            value: 'function hello() {\n  return "{{greeting}}";\n}'
        }
    ]
};
```

---

## Constraints & behavior notes

### Two-way binding is single-variable only

Two-way binding on the `value` param only activates for a **single** variable binder (`'{{key}}'`). Placeholder binders, expression binders, and `jaml.var()` with a transform function are **one-way** — the element displays the computed value but does not publish back on change.

<!-- prettier-ignore -->
```javascript
// Two-way: element reads AND writes back to "name"
value: '{{name}}'

// One-way: element displays the result but never publishes back
value: '{{ firstName + " " + lastName }}'
```

### Expression binders only detect top-level keys

Inside an expression binder `'{{ expression }}'`, the parser scans for identifier names and checks them against top-level `vars` keys. Dot-paths like `user.name` are treated as `user` (the top-level key) with a `.name` property access — only `user` is subscribed. Managed plain-object and array mutations through `model.vars` publish changed paths and their ancestors, so an expression subscribed to `user` re-evaluates after `model.vars.user.name` changes. Mutating a retained raw reference, an opaque value or a blacklisted path is outside that managed notification contract.

<!-- prettier-ignore -->
```javascript
vars: { user: { name: 'Alice' } }

// Subscribes to "user". Managed model.vars.user.name writes notify it.
value: '{{ user.name.toUpperCase() }}'

// A direct path binder watches the exact key and can publish back:
value: '{{user.name}}'
```

### Watcher initialization and replay

User-declared watchers default to `init: false`; generated parameter bindings normally use `init: 'sync'`. With available data, `'sync'` evaluates immediately during watcher activation, while `true` schedules the initial callback using the watcher's debounce path. Missing data can postpone the initial application.

Initialization tracks which keys already have model data and can suppress later `State.initial` replay for those keys. `init: true` can also suppress such replay; it is not a promise to receive every initial event. Choose initialization for the callback timing you need, not as a replay-all setting.

### `valueKey` with `@scope` searches the DOM

When `valueKey` uses `@scope`, the system walks up the DOM tree to find the nearest ancestor element with a `scopeBroker: true` model. It looks for the `[broker]` attribute on elements that have a `.model` property. This is different from the binder `@scope` syntax which resolves through the component tree — `valueKey@scope` resolves through the **rendered DOM**.

### Compound binder re-evaluates atomically

For a subscribed parameter, when a leaf dependency publishes a change, the **entire** compound binder object is rebuilt with fresh values. For a compound binder in `props`, rebuilding happens when the property is read. This means all sibling leaf values are recalculated together, not just the one that changed. For expensive computations, consider splitting into separate binders.

### Template literal binders

Template literals with embedded expressions work inside binders. Use backtick syntax `` `{{ ... }}` `` for string interpolation with expressions:

<!-- prettier-ignore -->
```javascript
// Embed a reactive value inside a template literal
value: '{{ `User ${user.name} has score ${score}` }}'

// Works with expressions too
cap: '{{ `Total: $${(price * quantity).toFixed(2)}` }}'
```

### Fallback / default value expressions

Use `||` or ternary operators for fallback values when a key might be undefined:

<!-- prettier-ignore -->
```javascript
// Fallback to another key
cap: '{{name || fallbackName}}'

// Fallback to a literal
value: '{{count || 0}}'

// Ternary
state: '{{score > 50 ? "pass" : "fail"}}'
```

### Array index access

Brackets `[n]` and dot notation `.n` both work for array index access:

<!-- prettier-ignore -->
```javascript
// Dot notation (numeric index)
value: '{{items.0}}'        // first element

// Bracket notation
value: '{{items[2]}}'       // third element

// Works inside expressions too
cap: '{{ items[selected] }}'
```

### Binders inside `vars`

A `vars` value can itself be a binder string referencing another key. This creates a reactive alias:

```javascript jaml-playground
export default {
    type: 'container',
    vars: {
        primary: '{{theme.accent}}', // aliases theme.accent
        theme: { accent: 'blue' }
    },
    components: [
        { type: 'input-color', cap: 'Accent', value: '{{theme.accent}}' },
        { type: 'indicator', cap: 'Primary', value: '{{primary}}' }
    ]
};
```

> **Note:** Be careful with circular references — a key referencing itself causes an infinite loop.

---

## `this` context in watchers and brokers

Inside **watcher callbacks**, `this` refers to the **element** (same as element hooks). For other lifecycle hooks the context varies — see [JAML Format Reference](./jaml-format.md#this-context-reference) for the full table.

For `this.cmpt`, `this.model`, `this.ref`, `this.vars`, `this.props` and `this.shared`, see the [`this` context reference](./jaml-format.md#this-context-reference).

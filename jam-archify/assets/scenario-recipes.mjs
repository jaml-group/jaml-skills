// Scenario guidance adapted from tt-a1i/archify, MIT; see ../UPSTREAM-LICENSE.txt.
// Pinned source: 3383334 (v3.3.5), archify/recipes/scenarios.mjs.
// These are authoring questions and requirements, not a graph schema or renderer.

const rawRecipes = [
    {
        "id": "system-overview",
        "type": "architecture",
        "suggestions": {
            "preset": "classic",
            "motion": "static",
            "views": "optional"
        },
        "signals": [
            [
                "system overview",
                12
            ],
            [
                "architecture",
                10
            ],
            [
                "components",
                6
            ],
            [
                "services",
                4
            ],
            [
                "repository",
                5
            ],
            [
                "trust boundary",
                8
            ],
            [
                "架构",
                10
            ],
            [
                "系统总览",
                12
            ],
            [
                "组件",
                6
            ],
            [
                "服务",
                4
            ],
            [
                "仓库",
                5
            ],
            [
                "信任边界",
                8
            ]
        ],
        "en": {
            "title": "System overview",
            "question": "What exists, who owns it, and how is it connected?",
            "summary": "A bounded map of core components, external dependencies, primary paths, and trust boundaries.",
            "useWhen": "Onboarding, design reviews, repository orientation, or explaining a service landscape.",
            "avoidWhen": "The audience needs exact call order, state transitions, or row-level data lineage.",
            "include": [
                "8–12 core components",
                "one primary path",
                "external dependencies",
                "trust boundaries"
            ],
            "prompt": "Analyze this repository, then use jam-archify with native JAML to create a high-level architecture diagram. Show 8–12 core runtime components, one primary request or data path, external dependencies, ownership or trust boundaries, and put supporting detail in cards instead of adding more edges.",
            "descriptionPrompt": "Use jam-archify with native JAML to turn this plain-language system description into a high-level architecture diagram: [describe the users, core components, primary path, external dependencies, and boundaries]. No repository is required. Ask only for missing facts that would materially change the diagram, mark any remaining unknowns instead of inventing them, and keep one obvious primary path across 8–12 core components."
        },
        "zh-CN": {
            "title": "系统总览",
            "question": "系统里有什么、归谁负责、彼此如何连接？",
            "summary": "用一张有边界的图展示核心组件、外部依赖、主路径和信任边界。",
            "useWhen": "适合新人上手、方案评审、仓库梳理和服务全景说明。",
            "avoidWhen": "如果重点是精确调用顺序、状态流转或字段级血缘，请换其他配方。",
            "include": [
                "8–12 个核心组件",
                "一条主路径",
                "外部依赖",
                "归属或信任边界"
            ],
            "prompt": "分析这个仓库，然后用 jam-archify 原生 JAML 生成高层系统架构图。展示 8–12 个核心运行时组件、一条主要请求或数据路径、外部依赖、归属或信任边界；支持性细节放进卡片，不要继续堆连线。",
            "descriptionPrompt": "用 jam-archify 原生 JAML 把下面这段自然语言系统描述画成高层架构图：[在这里描述用户、核心组件、主要路径、外部依赖和边界]。不需要代码库。只追问会实质影响图的缺失信息，其余不确定内容要标明而不是编造；保留 8–12 个核心组件和一条一眼可见的主路径。"
        }
    },
    {
        "id": "deployment-ownership",
        "type": "architecture",
        "suggestions": {
            "preset": "blueprint",
            "motion": "trace",
            "views": "recommended"
        },
        "signals": [
            [
                "deployment topology",
                14
            ],
            [
                "region",
                7
            ],
            [
                "vpc",
                9
            ],
            [
                "cluster",
                6
            ],
            [
                "availability zone",
                8
            ],
            [
                "ownership",
                7
            ],
            [
                "cloud deployment",
                12
            ],
            [
                "部署拓扑",
                14
            ],
            [
                "区域",
                6
            ],
            [
                "集群",
                6
            ],
            [
                "可用区",
                8
            ],
            [
                "资源归属",
                9
            ],
            [
                "跨区",
                8
            ]
        ],
        "en": {
            "title": "Deployment ownership",
            "question": "Where does each workload run, and what crosses a boundary?",
            "summary": "A deployment-focused map of regions, networks, clusters, workloads, stores, and cross-boundary mechanisms.",
            "useWhen": "Cloud reviews, production readiness, multi-region planning, or infrastructure ownership handoffs.",
            "avoidWhen": "Deployment facts are unknown or the real question is application behavior rather than placement.",
            "include": [
                "regions and networks",
                "workload ownership",
                "stateful services",
                "named boundary crossings"
            ],
            "prompt": "Use jam-archify with native JAML to draw the known production deployment topology. Group actual resources by region, network, cluster and owner, and label real boundary-crossing mechanisms. Keep unknown deployment facts explicit. Enable a fail-closed deployment ownership review only when the user requests it; if its automated checks are unavailable, report that gap instead of claiming validation."
        },
        "zh-CN": {
            "title": "部署与归属",
            "question": "每个工作负载运行在哪里，哪些连接跨越了边界？",
            "summary": "围绕 Region、网络、集群、工作负载、存储和跨边界机制组织部署图。",
            "useWhen": "适合云上评审、生产就绪、多区域规划和基础设施交接。",
            "avoidWhen": "部署事实不清楚，或真正问题是应用行为而不是资源位置时不要使用。",
            "include": [
                "区域与网络",
                "工作负载归属",
                "有状态服务",
                "明确的跨边界机制"
            ],
            "prompt": "用 jam-archify 原生 JAML 绘制已知的生产部署拓扑。按真实的区域、网络、集群和负责人组织资源，并标注跨边界机制。未知部署事实要明确标出。仅在用户要求时启用失败即阻断的部署归属评审；自动检查不可用时明确说明缺口，不能声称已完成验证。"
        }
    },
    {
        "id": "agent-tool-call",
        "type": "workflow",
        "suggestions": {
            "preset": "signal-flow",
            "motion": "trace",
            "views": "recommended"
        },
        "signals": [
            [
                "agent tool call",
                16
            ],
            [
                "tool call",
                12
            ],
            [
                "approval gate",
                10
            ],
            [
                "human in the loop",
                9
            ],
            [
                "mcp",
                7
            ],
            [
                "planner",
                6
            ],
            [
                "agent loop",
                10
            ],
            [
                "智能体工具调用",
                16
            ],
            [
                "工具调用",
                12
            ],
            [
                "审批门",
                10
            ],
            [
                "人在回路",
                9
            ],
            [
                "规划器",
                6
            ],
            [
                "智能体循环",
                10
            ]
        ],
        "en": {
            "title": "Agent tool-call loop",
            "question": "How does an agent plan, get permission, act, recover, and report?",
            "summary": "A lane-based agent loop with policy gates, tool execution, exception recovery, evidence, and final response.",
            "useWhen": "Explaining agent runtimes, MCP/tool orchestration, approvals, retries, or observability.",
            "avoidWhen": "The goal is only to show static agent components or exact API message timing.",
            "include": [
                "request and planning",
                "policy or approval gate",
                "tool execution",
                "exception and evidence paths"
            ],
            "prompt": "Use jam-archify with native JAML workflow mode to explain this agent tool-call loop. Separate user surface, agent runtime, policy boundary, exception handling, tool execution, and observability into lanes. Make the successful path primary and show approval, retry, blocked, and evidence paths explicitly.",
            "descriptionPrompt": "Use jam-archify with native JAML workflow mode to turn this description into a diagram: [paste the actors, main steps, decisions, approvals, and exception paths]. Use lanes for distinct owners, keep one unmistakable happy path, and mark missing ownership or unresolved branches instead of inventing them."
        },
        "zh-CN": {
            "title": "智能体工具调用",
            "question": "智能体如何规划、获批、执行、恢复并汇报？",
            "summary": "用泳道表达策略门、工具执行、异常恢复、证据和最终回复。",
            "useWhen": "适合解释 Agent Runtime、MCP/工具编排、审批、重试和可观测性。",
            "avoidWhen": "如果只想看静态组件，或重点是精确 API 消息时序，请换其他配方。",
            "include": [
                "请求与规划",
                "策略或审批门",
                "工具执行",
                "异常与证据路径"
            ],
            "prompt": "用 jam-archify 原生 JAML 工作流模式解释这段智能体工具调用。把用户界面、Agent Runtime、策略边界、异常处理、工具执行和可观测性分成泳道；突出成功主路径，并明确展示审批、重试、阻塞和证据路径。",
            "descriptionPrompt": "用 jam-archify 原生 JAML 工作流模式把下面的描述画成图：[粘贴参与者、主要步骤、决策、审批和异常路径]。不同负责方使用独立泳道，保留一条明确的成功主路径，缺失的负责人或未定分支要标明而不是编造。"
        }
    },
    {
        "id": "delivery-workflow",
        "type": "workflow",
        "suggestions": {
            "preset": "classic",
            "motion": "trace",
            "views": "optional"
        },
        "signals": [
            [
                "ci/cd",
                14
            ],
            [
                "release workflow",
                14
            ],
            [
                "deployment pipeline",
                11
            ],
            [
                "pull request",
                7
            ],
            [
                "staging",
                7
            ],
            [
                "rollback",
                8
            ],
            [
                "发布流程",
                14
            ],
            [
                "流水线",
                9
            ],
            [
                "上线",
                7
            ],
            [
                "预发",
                7
            ],
            [
                "回滚",
                8
            ],
            [
                "审批发布",
                10
            ]
        ],
        "en": {
            "title": "Delivery workflow",
            "question": "How does a change move safely from commit to production?",
            "summary": "A delivery flow with build, checks, environments, approvals, smoke tests, rollback, and ownership lanes.",
            "useWhen": "CI/CD design, release reviews, deployment governance, or onboarding developers to delivery.",
            "avoidWhen": "The question is where infrastructure runs or what states a deployment object can occupy.",
            "include": [
                "trigger and build",
                "blocking checks",
                "approval and environments",
                "rollback and verification"
            ],
            "prompt": "Use jam-archify with native JAML workflow mode to draw this delivery process from commit to production. Separate developer, CI, approval, environment, and exception lanes; mark blocking checks, smoke tests, ownership, and the rollback path. Keep one unmistakable happy path."
        },
        "zh-CN": {
            "title": "研发交付流程",
            "question": "一次变更如何安全地从提交走到生产？",
            "summary": "展示构建、检查、环境、审批、冒烟、回滚和负责人泳道。",
            "useWhen": "适合 CI/CD 设计、发布评审、部署治理和研发新人上手。",
            "avoidWhen": "如果重点是基础设施位置或部署对象的状态集合，请换架构图或生命周期图。",
            "include": [
                "触发与构建",
                "阻断检查",
                "审批与环境",
                "回滚与验证"
            ],
            "prompt": "用 jam-archify 原生 JAML 工作流模式绘制从代码提交到生产发布的流程。拆分开发者、CI、审批、环境和异常泳道；标出阻断检查、冒烟测试、负责人和回滚路径，并保留一条一眼可见的成功主路径。"
        }
    },
    {
        "id": "incident-runbook",
        "type": "workflow",
        "suggestions": {
            "preset": "signal-flow",
            "motion": "trace",
            "views": "recommended"
        },
        "signals": [
            [
                "incident response",
                15
            ],
            [
                "runbook",
                12
            ],
            [
                "outage",
                9
            ],
            [
                "triage",
                8
            ],
            [
                "mitigation",
                8
            ],
            [
                "escalation",
                7
            ],
            [
                "事故处置",
                15
            ],
            [
                "故障",
                9
            ],
            [
                "应急预案",
                12
            ],
            [
                "排障",
                9
            ],
            [
                "缓解",
                7
            ],
            [
                "升级响应",
                8
            ]
        ],
        "en": {
            "title": "Incident runbook",
            "question": "How do responders detect, triage, mitigate, verify, and escalate?",
            "summary": "An operational workflow that separates signals, responders, mitigation, communications, and recovery proof.",
            "useWhen": "Incident playbooks, on-call handoffs, reliability reviews, and tabletop exercises.",
            "avoidWhen": "The audience needs live metrics or a post-incident component topology instead of response actions.",
            "include": [
                "detection signal",
                "triage owner",
                "mitigation and rollback",
                "verification and communication"
            ],
            "prompt": "Use jam-archify with native JAML workflow mode to turn this incident runbook into responder lanes. Show detection, triage, mitigation, escalation, communication, rollback, and recovery verification. Separate decision gates from actions and make missing ownership visible."
        },
        "zh-CN": {
            "title": "事故处置 Runbook",
            "question": "响应者如何发现、分诊、缓解、验证并升级？",
            "summary": "把信号、响应者、缓解动作、沟通和恢复证据拆成可执行流程。",
            "useWhen": "适合故障预案、On-call 交接、稳定性评审和桌面演练。",
            "avoidWhen": "如果受众需要实时指标仪表盘或事故后的组件拓扑，而不是响应动作，请换其他视图。",
            "include": [
                "发现信号",
                "分诊负责人",
                "缓解与回滚",
                "恢复验证与沟通"
            ],
            "prompt": "用 jam-archify 原生 JAML 工作流模式把事故处置预案画成响应者泳道。展示发现、分诊、缓解、升级、沟通、回滚和恢复验证；把决策门与操作分开，并让缺失的负责人清晰可见。"
        }
    },
    {
        "id": "api-request",
        "type": "sequence",
        "suggestions": {
            "preset": "classic",
            "motion": "trace",
            "views": "optional"
        },
        "signals": [
            [
                "api request",
                14
            ],
            [
                "request response",
                12
            ],
            [
                "call chain",
                11
            ],
            [
                "cache miss",
                13
            ],
            [
                "jwt",
                8
            ],
            [
                "who calls whom",
                12
            ],
            [
                "api 请求",
                14
            ],
            [
                "请求响应",
                12
            ],
            [
                "调用链",
                11
            ],
            [
                "缓存未命中",
                13
            ],
            [
                "谁调用谁",
                12
            ],
            [
                "鉴权链路",
                9
            ]
        ],
        "en": {
            "title": "API request chain",
            "question": "Who calls whom, in what order, and what returns?",
            "summary": "A time-ordered request path with authentication, cache fallback, persistence, return traffic, and async trace.",
            "useWhen": "API documentation, debugging request latency, auth reviews, or explaining cache fallback.",
            "avoidWhen": "Order is unimportant and the audience only needs the stable service topology.",
            "include": [
                "callers and callees",
                "request and return messages",
                "fallback or error path",
                "async side effects"
            ],
            "prompt": "Use jam-archify with native JAML sequence mode to show this request from caller to final response. Include authentication, cache hit or miss, persistence fallback, return messages, and asynchronous trace or event emission. Keep message labels short and order unambiguous.",
            "descriptionPrompt": "Use jam-archify with native JAML sequence mode to draw this interaction: [paste the participants, calls, returns, fallback, and asynchronous side effects]. Keep message order unambiguous, labels short, and unknown behavior explicit. No repository is required."
        },
        "zh-CN": {
            "title": "API 请求链",
            "question": "谁调用谁、顺序如何、最终返回什么？",
            "summary": "按时间展示鉴权、缓存回退、持久化、返回流量和异步追踪。",
            "useWhen": "适合 API 文档、请求耗时排查、鉴权评审和缓存回退说明。",
            "avoidWhen": "如果顺序不重要，受众只需要稳定的服务拓扑，请用架构图。",
            "include": [
                "调用方与被调用方",
                "请求与返回消息",
                "回退或错误路径",
                "异步副作用"
            ],
            "prompt": "用 jam-archify 原生 JAML 时序模式展示从调用方到最终响应的完整请求。包含鉴权、缓存命中或未命中、持久化回退、返回消息，以及异步 Trace 或事件上报；消息标签保持简短，顺序必须明确。",
            "descriptionPrompt": "用 jam-archify 原生 JAML 时序模式绘制下面的交互：[粘贴参与者、调用、返回、回退和异步副作用]。确保消息顺序无歧义、标签简短，并明确标注未知行为。不需要代码库。"
        }
    },
    {
        "id": "async-roundtrip",
        "type": "sequence",
        "suggestions": {
            "preset": "signal-flow",
            "motion": "trace",
            "views": "recommended"
        },
        "signals": [
            [
                "async roundtrip",
                14
            ],
            [
                "webhook",
                10
            ],
            [
                "callback",
                10
            ],
            [
                "acknowledgement",
                8
            ],
            [
                "timeout",
                7
            ],
            [
                "retry message",
                8
            ],
            [
                "异步回调",
                14
            ],
            [
                "回调",
                10
            ],
            [
                "确认消息",
                8
            ],
            [
                "超时",
                7
            ],
            [
                "消息重试",
                9
            ],
            [
                "webhook",
                10
            ]
        ],
        "en": {
            "title": "Async roundtrip",
            "question": "What happens after the initial request returns?",
            "summary": "A sequence view of enqueue, acknowledgement, background work, callbacks, retries, timeout, and final consistency.",
            "useWhen": "Webhooks, jobs, queues, payment callbacks, eventual consistency, or async API contracts.",
            "avoidWhen": "The primary question is topic topology and consumer ownership rather than time order.",
            "include": [
                "initial acknowledgement",
                "queue or scheduler",
                "background work",
                "callback, retry, and timeout"
            ],
            "prompt": "Use jam-archify with native JAML sequence mode to explain this asynchronous roundtrip. Show the initial acknowledgement, enqueue or scheduling step, background processing, callback or polling, retry and timeout behavior, and the point where the caller can observe final consistency."
        },
        "zh-CN": {
            "title": "异步往返链路",
            "question": "初始请求返回之后，后台还会发生什么？",
            "summary": "按时间展示入队、确认、后台处理、回调、重试、超时和最终一致。",
            "useWhen": "适合 Webhook、后台任务、队列、支付回调、最终一致和异步 API 契约。",
            "avoidWhen": "如果重点是 Topic 拓扑和消费者归属，而不是时间顺序，请用事件数据流配方。",
            "include": [
                "初始确认",
                "队列或调度器",
                "后台处理",
                "回调、重试与超时"
            ],
            "prompt": "用 jam-archify 原生 JAML 时序模式解释这段异步往返链路。展示初始确认、入队或调度、后台处理、回调或轮询、重试与超时，以及调用方何时能观察到最终一致结果。"
        }
    },
    {
        "id": "data-lineage",
        "type": "dataflow",
        "suggestions": {
            "preset": "classic",
            "motion": "trace",
            "views": "recommended"
        },
        "signals": [
            [
                "data lineage",
                15
            ],
            [
                "etl",
                12
            ],
            [
                "warehouse",
                9
            ],
            [
                "pii",
                11
            ],
            [
                "governance",
                9
            ],
            [
                "analytics pipeline",
                12
            ],
            [
                "数据血缘",
                15
            ],
            [
                "数据管道",
                11
            ],
            [
                "数仓",
                9
            ],
            [
                "治理",
                9
            ],
            [
                "隐私数据",
                10
            ],
            [
                "用户同意",
                9
            ]
        ],
        "en": {
            "title": "Data lineage",
            "question": "Where does data come from, how does it change, and who consumes it?",
            "summary": "A governed path from sources through consent, transforms, sensitive stores, warehouse, and consumers.",
            "useWhen": "Analytics architecture, ETL/ELT review, PII assessment, warehouse design, or model feature lineage.",
            "avoidWhen": "The audience needs request timing or operational task ownership rather than data assets.",
            "include": [
                "sources and assets",
                "transform stages",
                "classification or consent",
                "stores and consumers"
            ],
            "prompt": "Use jam-archify with native JAML dataflow mode to map this data lineage. Name every data asset and transform, show consent or classification boundaries, distinguish streaming from batch paths, and identify stores plus downstream consumers. Do not use unlabeled flows."
        },
        "zh-CN": {
            "title": "数据血缘",
            "question": "数据从哪里来、如何变化、最终被谁消费？",
            "summary": "从来源经过同意、转换、敏感存储、数仓直到消费者的治理路径。",
            "useWhen": "适合分析架构、ETL/ELT 评审、PII 评估、数仓设计和特征血缘。",
            "avoidWhen": "如果受众需要请求时序或操作负责人，而不是数据资产，请换其他配方。",
            "include": [
                "数据来源与资产",
                "转换阶段",
                "分类或同意边界",
                "存储与消费者"
            ],
            "prompt": "用 jam-archify 原生 JAML 数据流模式梳理这段数据血缘。为每个数据资产和转换命名，展示用户同意或数据分类边界，区分流式与批处理路径，并标明存储和下游消费者；所有数据流都必须有标签。"
        }
    },
    {
        "id": "event-stream",
        "type": "dataflow",
        "suggestions": {
            "preset": "signal-flow",
            "motion": "trace",
            "views": "recommended"
        },
        "signals": [
            [
                "event stream",
                15
            ],
            [
                "kafka topology",
                14
            ],
            [
                "topic",
                8
            ],
            [
                "consumer group",
                11
            ],
            [
                "dead letter",
                10
            ],
            [
                "dlq",
                10
            ],
            [
                "事件流",
                15
            ],
            [
                "kafka 拓扑",
                14
            ],
            [
                "主题",
                7
            ],
            [
                "消费者组",
                11
            ],
            [
                "死信",
                10
            ],
            [
                "事件地铁图",
                12
            ]
        ],
        "en": {
            "title": "Event-stream topology",
            "question": "Which events move through which topics, processors, groups, and failure paths?",
            "summary": "A stream map of producers, topics, ordered processors, consumer groups, state, replay, and DLQ.",
            "useWhen": "Kafka/event-platform design, stream processing reviews, ownership, replay, and failure handling.",
            "avoidWhen": "Topic names, consumer groups, and delivery semantics are not known—use a generic workflow instead.",
            "include": [
                "producers and event names",
                "topics and ordering",
                "processors and consumer groups",
                "state, replay, and DLQ"
            ],
            "prompt": "Use jam-archify with native JAML dataflow mode to draw this event-stream topology. Name producers, events, topics, ordered processors, consumer groups, state stores, replay paths, and the DLQ. Show ownership and delivery semantics only when supported by evidence.",
            "descriptionPrompt": "Use jam-archify with native JAML dataflow mode to map this data journey: [paste the sources, data assets, transforms, stores, boundaries, and consumers]. Label every flow, distinguish streaming from batch where relevant, and mark unknown classifications or ownership instead of inventing them."
        },
        "zh-CN": {
            "title": "事件流拓扑",
            "question": "哪些事件经过哪些 Topic、处理器、消费者组和失败路径？",
            "summary": "展示生产者、Topic、有序处理器、消费者组、状态、重放和 DLQ。",
            "useWhen": "适合 Kafka/事件平台设计、流处理评审、归属、重放和失败处理。",
            "avoidWhen": "如果 Topic、消费者组和投递语义都不清楚，请先用通用工作流，不要编造事件拓扑。",
            "include": [
                "生产者与事件名",
                "Topic 与顺序",
                "处理器与消费者组",
                "状态、重放与 DLQ"
            ],
            "prompt": "用 jam-archify 原生 JAML 数据流模式绘制这段事件流拓扑。命名生产者、事件、Topic、有序处理器、消费者组、状态存储、重放路径和 DLQ；只有在证据充分时才标注归属和投递语义。",
            "descriptionPrompt": "用 jam-archify 原生 JAML 数据流模式梳理下面的数据路径：[粘贴来源、数据资产、转换、存储、边界和消费者]。为每条数据流标注名称，在有意义时区分流式与批处理，未知的分类或归属要标明而不是编造。"
        }
    },
    {
        "id": "object-lifecycle",
        "type": "lifecycle",
        "suggestions": {
            "preset": "classic",
            "motion": "trace",
            "views": "optional"
        },
        "signals": [
            [
                "state machine",
                15
            ],
            [
                "object lifecycle",
                14
            ],
            [
                "status transition",
                11
            ],
            [
                "terminal state",
                9
            ],
            [
                "retry state",
                8
            ],
            [
                "状态机",
                15
            ],
            [
                "生命周期",
                13
            ],
            [
                "状态流转",
                11
            ],
            [
                "终态",
                9
            ],
            [
                "等待态",
                8
            ],
            [
                "重试状态",
                8
            ]
        ],
        "en": {
            "title": "Object lifecycle",
            "question": "Which states exist, what events move between them, and how does it end?",
            "summary": "A state model with active work, waits, retries, cancellation, failure, and explicit terminal outcomes.",
            "useWhen": "Tasks, orders, tickets, subscriptions, jobs, agent runs, or any durable object with status.",
            "avoidWhen": "The object has no durable state and the real question is participant interaction over time.",
            "include": [
                "start and active states",
                "event-labelled transitions",
                "wait and retry states",
                "all terminal outcomes"
            ],
            "prompt": "Use jam-archify with native JAML lifecycle mode to model this object. Separate main progress, waiting or interruption states, and terminal outcomes. Label transitions with events, include retry, cancellation, timeout, success, and failure where real, and never hide an ending.",
            "descriptionPrompt": "Use jam-archify with native JAML lifecycle mode to model this object: [paste its states, transition events, waits, retries, cancellation, and terminal outcomes]. Separate active, waiting, recoverable-failure, and terminal states, and never hide an ending. No repository is required."
        },
        "zh-CN": {
            "title": "对象生命周期",
            "question": "有哪些状态、什么事件触发流转、最终如何结束？",
            "summary": "展示执行、等待、重试、取消、失败以及明确终态的状态模型。",
            "useWhen": "适合任务、订单、工单、订阅、作业、Agent Run 等带持久状态的对象。",
            "avoidWhen": "对象没有持久状态，真正问题是参与者随时间的交互时，请使用时序图。",
            "include": [
                "开始与执行态",
                "带事件的转换",
                "等待与重试态",
                "所有终态"
            ],
            "prompt": "用 jam-archify 原生 JAML 生命周期模式建模这个对象。分开主进度、等待或中断状态和终态；用事件标注转换，并在真实存在时展示重试、取消、超时、成功和失败，不能隐藏任何结束方式。",
            "descriptionPrompt": "用 jam-archify 原生 JAML 生命周期模式建模这个对象：[粘贴它的状态、转换事件、等待、重试、取消和终态]。分开执行、等待、可恢复失败和终态，不要隐藏任何结束方式。不需要代码库。"
        }
    },
    {
        "id": "deployment-lifecycle",
        "type": "lifecycle",
        "suggestions": {
            "preset": "signal-flow",
            "motion": "trace",
            "views": "recommended"
        },
        "signals": [
            [
                "deployment lifecycle",
                15
            ],
            [
                "release state",
                10
            ],
            [
                "promotion state",
                9
            ],
            [
                "approval status",
                8
            ],
            [
                "rollback state",
                10
            ],
            [
                "部署生命周期",
                15
            ],
            [
                "发布状态",
                10
            ],
            [
                "晋级",
                7
            ],
            [
                "审批状态",
                8
            ],
            [
                "回滚状态",
                10
            ]
        ],
        "en": {
            "title": "Deployment lifecycle",
            "question": "What state is a release in, and what can happen next?",
            "summary": "A deployment state model covering queued, building, verifying, approval, promotion, rollback, and terminal outcomes.",
            "useWhen": "Release controllers, GitOps reconciliation, environment promotion, or deployment status APIs.",
            "avoidWhen": "The question is the human/CI sequence of delivery actions rather than the deployment object state.",
            "include": [
                "queued and running states",
                "verification and approval",
                "promotion and rollback",
                "success, failure, cancellation"
            ],
            "prompt": "Use jam-archify with native JAML lifecycle mode to model the deployment object. Show queued, building, verifying, waiting for approval, promoting, rolling back, and every terminal outcome. Label the events and guards that permit each transition."
        },
        "zh-CN": {
            "title": "部署生命周期",
            "question": "一次发布当前处于什么状态，下一步可能发生什么？",
            "summary": "覆盖排队、构建、验证、审批、晋级、回滚和终态的部署状态模型。",
            "useWhen": "适合发布控制器、GitOps 对账、环境晋级和部署状态 API。",
            "avoidWhen": "如果重点是人员与 CI 的交付动作顺序，而不是部署对象状态，请用交付工作流。",
            "include": [
                "排队与执行态",
                "验证与审批",
                "晋级与回滚",
                "成功、失败与取消"
            ],
            "prompt": "用 jam-archify 原生 JAML 生命周期模式建模部署对象。展示排队、构建、验证、等待审批、晋级、回滚以及所有终态，并标注允许每次状态转换的事件和守卫条件。"
        }
    },
    {
        "id": "database-schema",
        "type": "erd",
        "suggestions": { "preset": "blueprint", "motion": "static", "views": "optional" },
        "signals": [["erd", 14], ["database schema", 14], ["entity relationship", 12], ["foreign key", 10], ["table", 5], ["数据库表", 12], ["实体关系", 14], ["外键", 10]],
        "en": {
            "title": "Database schema (ERD)",
            "question": "Which tables exist, what keys identify them, and how do foreign keys connect them?",
            "summary": "A table-first entity-relationship diagram with explicit PK/FK/UK badges, typed columns, cardinality, and rectangular domain bands.",
            "useWhen": "Schema reviews, migration planning, ORM/SQL auditing, or onboarding to relational data models.",
            "avoidWhen": "You need runtime service topology or event streaming pipelines instead of relational table schemas.",
            "include": ["core tables and views", "PK / FK / UK column badges", "explicit foreign-key cardinality", "rectangular domain bands"],
            "prompt": "Analyze the schema definitions, then use jam-archify native JAML ERD mode to draw the tables, PK/FK/UK attributes, explicit foreign-key relationships with cardinality, and rectangular domain groupings."
        },
        "zh-CN": {
            "title": "数据库表结构（ERD）",
            "question": "有哪些数据表、各自的主外键是什么、表之间如何关联？",
            "summary": "以物理表为核心的实体关系图，明确展示 PK/FK/UK 标记、字段类型、基数与矩形域分组。",
            "useWhen": "适合表结构评审、迁移规划、ORM/SQL 审计或数据模型入门。",
            "avoidWhen": "如果重点是服务运行时拓扑或事件流管道，请使用架构图或数据流图。",
            "include": ["核心表与视图", "PK / FK / UK 字段标记", "显式外键与基数", "矩形域分组"],
            "prompt": "分析数据库 schema，用 jam-archify 原生 JAML ERD 模式绘制核心数据表、PK/FK/UK 字段、带基数的外键关系与矩形域分组。"
        }
    },
    {
        "id": "payment-modules",
        "type": "class",
        "suggestions": { "preset": "editorial", "motion": "static", "views": "optional" },
        "signals": [["class diagram", 14], ["uml", 12], ["inheritance", 10], ["interface", 8], ["composition", 8], ["类图", 14], ["接口实现", 10], ["继承", 8]],
        "en": {
            "title": "Module & class structure",
            "question": "How are classes, interfaces, and value types structured and composed?",
            "summary": "A native UML-style class diagram showing stereotypes, attributes, methods, inheritance, realization, composition, and dependencies.",
            "useWhen": "Object-oriented design reviews, TypeScript/Java/C# interface hierarchies, or domain model refactoring.",
            "avoidWhen": "You need runtime request sequences or service deployment boundaries.",
            "include": ["classes, interfaces, enums", "attributes and method signatures", "extends / implements / composes edges", "clear module grouping"],
            "prompt": "Inspect the module types, then use jam-archify native JAML class mode to model classes, interfaces, stereotypes, key attributes/methods, and inheritance or composition relationships."
        },
        "zh-CN": {
            "title": "模块与类结构图",
            "question": "核心类、接口和值类型是如何定义、继承与组合的？",
            "summary": "原生 UML 风格类图，呈现构造型、属性、方法以及继承、实现、组合和依赖关系。",
            "useWhen": "适合面向对象设计评审、TypeScript/Java/C# 接口层次或领域模型重构。",
            "avoidWhen": "如果重点是运行时请求顺序或部署边界，请使用序列图或架构图。",
            "include": ["类、接口与枚举", "关键属性与方法签名", "继承 / 实现 / 组合连线", "清晰的模块分组"],
            "prompt": "分析代码中的类型定义，用 jam-archify 原生 JAML 类图模式展示类、接口、构造型、核心属性与方法以及继承/组合关系。"
        }
    },
    {
        "id": "platform-hierarchy",
        "type": "tree",
        "suggestions": { "preset": "classic", "motion": "static", "views": "optional" },
        "signals": [["tree", 10], ["hierarchy", 12], ["taxonomy", 12], ["org chart", 12], ["capability tree", 14], ["树状图", 14], ["层级结构", 12], ["目录树", 10]],
        "en": {
            "title": "Hierarchy & taxonomy tree",
            "question": "How does a root capability, package, or org break down into parent-child branches?",
            "summary": "A strict single-parent, acyclic native JAML tree with crisp Lychee connectors and depth-aligned columns or rows.",
            "useWhen": "Capability breakdowns, package trees, ownership hierarchies, or decision taxonomies.",
            "avoidWhen": "Nodes have multiple parents or cross-links that form a general graph.",
            "include": ["single explicit root", "single parent per non-root node", "balanced branch spacing", "concise leaf descriptions"],
            "prompt": "Use jam-archify native JAML tree mode to break down the hierarchy from one explicit root into single-parent branches and leaves without cycles."
        },
        "zh-CN": {
            "title": "层级与分类树",
            "question": "根节点如何逐层拆解为父子分支与叶节点？",
            "summary": "严格单父节点、无环的原生 JAML 树图，配合整齐的 Lychee 连线与层级对齐。",
            "useWhen": "适合能力拆解、模块/包结构树、组织归属或分类体系。",
            "avoidWhen": "如果节点存在多父级或网状交叉引用，请改用架构图。",
            "include": ["唯一明确根节点", "每个非根节点仅一个父节点", "均衡的分支间距", "精炼的叶节点说明"],
            "prompt": "用 jam-archify 原生 JAML 树图模式从唯一根节点逐层展开单父分支与叶节点，确保无环。"
        }
    },
    {
        "id": "incident-timeline",
        "type": "timeline",
        "suggestions": { "preset": "editorial", "motion": "static", "views": "optional" },
        "signals": [["timeline", 14], ["chronology", 12], ["postmortem", 12], ["roadmap", 10], ["milestone", 9], ["时间线", 14], ["事后复盘", 12], ["里程碑", 9]],
        "en": {
            "title": "Incident & milestone timeline",
            "question": "What happened in chronological order, across which sources, and what caused what?",
            "summary": "A proportional clock-axis native JAML timeline with source lanes, timestamped event cards, and explicit causal arrows.",
            "useWhen": "Incident postmortems, release chronologies, audit trails, or product roadmaps.",
            "avoidWhen": "You need exact nested span durations in milliseconds (use waterfall instead).",
            "include": ["proportional time axis", "source or actor lanes", "timestamped milestone/incident cards", "causal edges only where verified"],
            "prompt": "Use jam-archify native JAML timeline mode to lay out verified events proportionally along a time axis across source lanes, connecting confirmed causal links."
        },
        "zh-CN": {
            "title": "事件与里程碑时间线",
            "question": "事件按时间先后如何发生、跨越哪些来源、彼此有何因果关系？",
            "summary": "按比例时间轴排布的原生 JAML 时间线，包含来源泳道、带时间戳的事件卡片与已确认的因果连线。",
            "useWhen": "适合故障复盘、发布编年史、审计轨迹或路线图。",
            "avoidWhen": "如果需要精确到毫秒的嵌套耗时跨度分析，请使用瀑布图。",
            "include": ["按比例排布的时间轴", "来源或角色泳道", "带时间戳的里程碑/故障卡片", "仅标注已验证的因果连线"],
            "prompt": "用 jam-archify 原生 JAML 时间线模式将已核实的事件按比例排布在时间轴与来源泳道上，并标明已确认的因果关系。"
        }
    },
    {
        "id": "checkout-timings",
        "type": "waterfall",
        "suggestions": { "preset": "signal-flow", "motion": "static", "views": "optional" },
        "signals": [["waterfall", 14], ["trace", 10], ["latency", 12], ["flame", 8], ["span", 10], ["critical path", 12], ["瀑布图", 14], ["链路耗时", 12], ["关键路径", 12]],
        "en": {
            "title": "Latency & trace waterfall",
            "question": "Where does wall-clock time go across nested spans, and what lies on the critical path?",
            "summary": "A common-axis native JAML waterfall chart with exact start/duration span bars, overlapping async work, and critical-path highlights.",
            "useWhen": "Request latency breakdowns, distributed trace analysis, cold-start profiling, or page-load waterfalls.",
            "avoidWhen": "You need coarse chronological milestones without span durations (use timeline instead).",
            "include": ["shared millisecond time axis", "exact startMs and durationMs bars", "critical path highlight", "parent-child or dependency links"],
            "prompt": "Use jam-archify native JAML waterfall mode to visualize span start offsets and durations against a shared time axis, highlighting the critical path."
        },
        "zh-CN": {
            "title": "链路耗时瀑布图",
            "question": "端到端耗时分布在哪些嵌套跨度上，关键路径在哪里？",
            "summary": "共享时间轴的原生 JAML 瀑布图，精确展示各跨度的起止时间、并行重叠与关键路径高亮。",
            "useWhen": "适合请求延迟拆解、分布式追踪分析、冷启动剖析或页面加载瀑布。",
            "avoidWhen": "如果只是按日期记录里程碑而无跨度耗时，请使用时间线。",
            "include": ["共享毫秒时间轴", "精确的起止耗时条", "关键路径高亮", "父子或依赖连线"],
            "prompt": "用 jam-archify 原生 JAML 瀑布图模式在共享时间轴上绘制各跨度的起始偏移与持续时间，并高亮关键路径。"
        }
    },
    {
        "id": "layout-repair",
        "type": "architecture",
        "suggestions": { "preset": "classic", "motion": "static", "views": "optional" },
        "signals": [["layout repair", 14], ["overlap", 10], ["crossing", 10], ["clipped", 10], ["排版修复", 14], ["连线交叉", 10], ["文字截断", 10]],
        "en": {
            "title": "Architecture layout repair",
            "question": "How do we eliminate overlaps, crossings, and clipped labels while preserving every verified fact?",
            "summary": "A focused repair workflow for tightening spacing, port spread, and corridor lanes in an existing native JAML architecture diagram.",
            "useWhen": "Browser verification or visual inspection reports overlapping boxes, crossing corridors, or clipped card text.",
            "avoidWhen": "You are authoring a brand-new diagram from scratch.",
            "include": ["preserve all node/edge IDs and facts", "increase card height or corridor gaps", "spread anchors on busy nodes", "re-verify in headless Chrome"],
            "prompt": "Keep every semantic ID, label, and source evidence fact intact, then repair geometry, spacing, and anchor corridors in this native JAML diagram until browser verification passes with zero overlaps or clipping."
        },
        "zh-CN": {
            "title": "架构图排版修复",
            "question": "如何在不丢失已验证事实的前提下消除重叠、交叉与文字截断？",
            "summary": "针对现有原生 JAML 架构图的定向排版修复流程，优化间距、端口分散与连线走廊。",
            "useWhen": "浏览器检查或视觉巡检发现卡片重叠、连线交叉或文字裁切时。",
            "avoidWhen": "如果你正在从零新建一张图。",
            "include": ["保留全部节点/连线 ID 与事实", "放宽卡片高度或走廊间距", "分散高频节点端口", "在无头 Chrome 中复验"],
            "prompt": "完整保留所有语义 ID、文案与源码证据，调整这张原生 JAML 图的间距、卡片尺寸与锚点走廊，直到浏览器校验实现零重叠、零截断。"
        }
    }
];

function freeze(value) {
    if (value && typeof value === 'object') {
        Object.values(value).forEach(freeze);
        Object.freeze(value);
    }
    return value;
}

export const scenarioDefaults = freeze({ preset: 'classic', motion: 'static', subtitle: false });
const factQualifications = {
    en: 'Use only supplied or repository-verified facts. Treat every listed state, branch, mechanism, boundary, store and component count below as a candidate to confirm, not a fact to invent. Include it only when supported; mark relevant unknowns explicitly and preserve the known system even when it has fewer items. ',
    'zh-CN': '只使用用户提供或经仓库验证的事实。下文列出的状态、分支、机制、边界、存储和组件数量都是待确认的候选项，不是需要编造的事实；仅在有依据时纳入，明确标注相关未知信息，即使实际项目更少也保留真实系统。'
};
export const scenarioRecipes = freeze(rawRecipes.map((recipe) => ({
    ...recipe,
    ...Object.fromEntries(Object.entries(factQualifications).map(([locale, qualification]) => [locale, {
        ...recipe[locale],
        prompt: qualification + recipe[locale].prompt,
        ...(recipe[locale].descriptionPrompt ? { descriptionPrompt: qualification + recipe[locale].descriptionPrompt } : {})
    }]))
})));
const language = (locale) => ['zh', 'zh-CN'].includes(locale) ? 'zh-CN' : 'en';
const normalize = (value) => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[\s_]+/g, ' ').trim();

export function listScenarioRecipes(locale = 'en') {
    return scenarioRecipes.map((recipe) => ({ id: recipe.id, type: recipe.type, ...recipe[language(locale)], suggestions: recipe.suggestions, defaults: scenarioDefaults }));
}

export function getScenarioRecipe(id, locale = 'en') {
    const _recipe = listScenarioRecipes(locale).find((recipe) => recipe.id === id);
    if (!_recipe) {
        throw new TypeError('Unknown native diagram scenario: ' + id + '.');
    }
    return _recipe;
}

// Recommendations are bounded keyword guidance; source evidence still owns facts.
export function recommendScenario(query, { locale } = {}) {
    const _text = normalize(query);
    const _language = language(locale ?? (/[\u3400-\u9fff]/u.test(_text) ? 'zh-CN' : 'en'));
    const _ranked = scenarioRecipes.map((recipe, index) => {
        const _exact = _text === recipe.id || _text === recipe.id.replaceAll('-', ' ');
        const _matches = recipe.signals.filter(([signal]) => _text.includes(normalize(signal)));
        return { id: recipe.id, order: index, score: _exact ? 100 : _matches.reduce((total, [, weight]) => total + weight, 0), matched: _exact ? [recipe.id] : _matches.map(([signal]) => signal) };
    }).sort((left, right) => right.score - left.score || left.order - right.order);
    const _winner = _ranked[0];
    return {
        locale: _language,
        confidence: _winner.score >= 14 ? 'high' : _winner.score >= 7 ? 'medium' : 'low',
        matchedSignals: _winner.matched,
        recommendation: getScenarioRecipe(_winner.id, _language),
        alternatives: _ranked.slice(1).filter((entry) => entry.score > 0).slice(0, 2).map((entry) => ({ ...getScenarioRecipe(entry.id, _language), score: entry.score }))
    };
}

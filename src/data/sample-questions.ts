import type { Difficulty, Question, QuestionOption } from "@/types/question"

function base(id: string, courseId: string, topic: string, text: string, difficulty: Difficulty, marks: number, explanation: string): Omit<Question, "type"> {
  return {
    id, courseId, topic, text, difficulty, marks, explanation,
    createdAt: "2026-09-10T09:00:00.000Z",
    updatedAt: "2026-09-10T09:00:00.000Z",
    assessmentIds: [],
  }
}

function options(...texts: string[]): QuestionOption[] {
  return texts.map((text, index) => ({ id: `option-${index + 1}`, text }))
}

// Twenty real records: five per course, covering every supported question type.
// These IDs are stable; sample questions are never regenerated during rendering.
export const sampleQuestions: Question[] = [
  {
    ...base("cmpe431-q1", "cmpe431", "Network layers", "At which OSI layer does a router primarily forward IP packets?", "easy", 2, "Routers use network-layer addressing and routing information to forward IP packets between networks."),
    type: "multiple-choice",
    options: options("Physical layer", "Network layer", "Transport layer", "Application layer"),
    correctOptionId: "option-2",
  },
  {
    ...base("cmpe431-q2", "cmpe431", "Transport protocols", "Which statements describe TCP? Select all that apply.", "medium", 3, "TCP establishes a connection and provides a reliable, ordered byte stream. It does not preserve application message boundaries."),
    type: "multiple-select",
    options: options("It is connection-oriented.", "It preserves application message boundaries.", "It provides a reliable, ordered byte stream.", "It provides no retransmission mechanism."),
    correctOptionIds: ["option-1", "option-3"],
  },
  {
    ...base("cmpe431-q3", "cmpe431", "IPv4 subnetting", "An IPv4 /24 subnet contains 256 total addresses.", "easy", 1, "A /24 prefix leaves 8 host bits, so the subnet contains 2^8 = 256 total addresses. In a conventional subnet, network and broadcast addresses are not assigned to hosts."),
    type: "true-false",
    correctAnswer: true,
  },
  {
    ...base("cmpe431-q4", "cmpe431", "IPv4 subnetting", "Explain two reasons an organization might divide a large IPv4 network into smaller subnets.", "medium", 4, "Subnetting supports address planning and separates broadcast domains when the subnets are routed appropriately."),
    type: "classical",
    modelAnswer: "One reason is to organize address allocation around departments, locations, or operational requirements. Another is to limit broadcast traffic to smaller routed broadcast domains. Subnet boundaries also provide convenient points for routing and access-control policies; subnetting alone does not enforce those policies.",
  },
  {
    ...base("cmpe431-q5", "cmpe431", "Naming services", "The distributed naming system commonly used to resolve domain names to IP addresses is called ___.", "easy", 1, "The Domain Name System (DNS) stores and resolves several record types, including records that associate names with IPv4 or IPv6 addresses."),
    type: "fill-blank",
    expectedAnswer: "DNS",
  },
  {
    ...base("swen301-q1", "swen301", "SOLID principles", "What does the Single Responsibility Principle recommend for a software module?", "easy", 2, "A module should group responsibilities that change for the same reason, rather than combining unrelated reasons for change."),
    type: "multiple-choice",
    options: options("It should contain exactly one method.", "It should have one reason to change.", "It should never depend on another module.", "It should contain the entire application."),
    correctOptionId: "option-2",
  },
  {
    ...base("swen301-q2", "swen301", "Modularity", "Which design goals generally improve modularity? Select all that apply.", "medium", 3, "High cohesion keeps related responsibilities together. Low coupling reduces unnecessary dependencies between modules."),
    type: "multiple-select",
    options: options("High cohesion within a module", "Global mutable state shared by every module", "Low coupling between modules", "Requiring every module to know all implementation details"),
    correctOptionIds: ["option-1", "option-3"],
  },
  {
    ...base("swen301-q3", "swen301", "SOLID principles", "The Dependency Inversion Principle recommends that high-level policy modules depend directly on low-level implementation details.", "medium", 2, "Dependency inversion recommends that high-level and low-level modules depend on abstractions, with details depending on those abstractions."),
    type: "true-false",
    correctAnswer: false,
  },
  {
    ...base("swen301-q4", "swen301", "Software architecture", "Describe a layered architecture and identify one benefit and one possible drawback.", "hard", 5, "Layering can separate responsibilities and constrain dependencies, but additional layers can add indirection and processing overhead."),
    type: "classical",
    modelAnswer: "A layered architecture groups responsibilities into layers, such as presentation, application logic, and data access. Dependencies are organized according to explicit layer rules. A benefit is separation of concerns, which can make modules easier to maintain or test. A possible drawback is extra indirection or performance overhead when requests must pass through several layers.",
  },
  {
    ...base("swen301-q5", "swen301", "Design patterns", "The ___ pattern defines a one-to-many dependency so interested objects can be notified when a subject changes state.", "medium", 2, "The Observer pattern separates a subject from observers that subscribe to its changes."),
    type: "fill-blank",
    expectedAnswer: "Observer",
  },
  {
    ...base("engi401-q1", "engi401", "Project scheduling", "In a dependency network with fixed activity durations and no resource constraints, what determines the earliest project completion time?", "medium", 2, "The critical path is a longest-duration path through the activity network. Delays on that path delay completion unless the schedule is changed."),
    type: "multiple-choice",
    options: options("The activity with the largest cost", "The shortest path through the network", "A longest-duration path through the network", "The number of people on the project"),
    correctOptionId: "option-3",
  },
  {
    ...base("engi401-q2", "engi401", "Risk management", "Which are recognized responses to a project threat? Select all that apply.", "medium", 3, "Avoidance changes the plan to eliminate a threat, mitigation reduces its likelihood or impact, and transfer assigns some consequences to another party."),
    type: "multiple-select",
    options: options("Avoid the threat", "Mitigate the threat", "Transfer the threat", "Hide the threat from stakeholders"),
    correctOptionIds: ["option-1", "option-2", "option-3"],
  },
  {
    ...base("engi401-q3", "engi401", "Resource planning", "Adding more people to a project always reduces its completion time.", "easy", 1, "Some work cannot be parallelized. Coordination, training, dependencies, and resource constraints can also prevent added staff from shortening a project."),
    type: "true-false",
    correctAnswer: false,
  },
  {
    ...base("engi401-q4", "engi401", "Change control", "A stakeholder requests a major feature after the scope baseline is approved. Describe a suitable change-control response.", "hard", 5, "An approved baseline should be changed through the agreed change-control process rather than by silently expanding the work."),
    type: "classical",
    modelAnswer: "Record and clarify the change request, then assess its effects on scope, schedule, cost, resources, quality, and risk. Submit the request to the authority defined by the project's change-control process. If approved, update the relevant plans and baseline, and communicate the decision and its consequences. If rejected, document and communicate the decision without informally adding the work.",
  },
  {
    ...base("engi401-q5", "engi401", "Scope management", "A deliverable-oriented decomposition of the project scope into manageable components is called a ___.", "easy", 2, "A Work Breakdown Structure decomposes project scope into progressively smaller components, including work packages."),
    type: "fill-blank",
    expectedAnswer: "Work Breakdown Structure",
  },
  {
    ...base("itec427-q1", "itec427", "Usability evaluation", "Which activity is an example of usability testing with representative users?", "easy", 2, "Usability testing observes representative users performing relevant tasks to identify problems and assess the interface."),
    type: "multiple-choice",
    options: options("Only asking developers whether they like the colors", "Observing representative users attempt realistic tasks", "Counting the number of source files", "Checking only whether the server is online"),
    correctOptionId: "option-2",
  },
  {
    ...base("itec427-q2", "itec427", "Usability heuristics", "Which practices support common usability heuristics? Select all that apply.", "medium", 3, "Clear feedback supports visibility of system status, consistent terminology supports consistency, and preventing invalid actions supports error prevention."),
    type: "multiple-select",
    options: options("Show clear feedback about system status", "Use consistent terminology", "Help prevent errors before they occur", "Require users to memorize every available command"),
    correctOptionIds: ["option-1", "option-2", "option-3"],
  },
  {
    ...base("itec427-q3", "itec427", "Interaction design", "For the same movement distance, Fitts's law predicts that a wider target generally takes longer to acquire than a narrower target.", "medium", 2, "For a fixed distance, increasing the effective target width reduces the index of difficulty and generally reduces predicted movement time."),
    type: "true-false",
    correctAnswer: false,
  },
  {
    ...base("itec427-q4", "itec427", "User-centered design", "Explain how user research, prototyping, and evaluation work together in an iterative user-centered design process.", "hard", 5, "User-centered design uses evidence about users and their context, then revises designs based on evaluation rather than treating an initial design as final."),
    type: "classical",
    modelAnswer: "User research establishes who the users are, their goals, tasks, constraints, and context. Prototypes make possible solutions concrete at an appropriate level of detail. Evaluation with suitable methods reveals usability problems and tests design assumptions. The findings guide revisions and further research, prototyping, and evaluation across multiple iterations.",
  },
  {
    ...base("itec427-q5", "itec427", "Cognitive principles", "Showing visible menu choices instead of requiring memorized commands supports ___ rather than recall.", "easy", 1, "Recognition lets users identify an available choice from visible cues, reducing the burden of remembering information without those cues."),
    type: "fill-blank",
    expectedAnswer: "recognition",
  },
]

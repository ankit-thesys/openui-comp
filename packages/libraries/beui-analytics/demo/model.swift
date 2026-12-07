import Foundation
import FoundationModels

@Generable
enum ViewKind {
    case funnel, channels, trend, details, unsupported
}

struct Packet: Encodable {
    let view: String?
    let insight: String
}
do {
    guard SystemLanguageModel.default.availability == .available else {
        throw NSError(domain: "Analytics", code: 1, userInfo: [NSLocalizedDescriptionKey: "Enable Apple Intelligence to use the on-device demo."])
    }
    struct Exchange: Decodable { let question: String; let answer: String }
    struct Request: Decodable { let history: [Exchange]; let question: String }
    let data = FileHandle.standardInput.readDataToEndOfFile()
    let request = try JSONDecoder().decode(Request.self, from: data)
    let payload = try JSONSerialization.jsonObject(with: data) as? [String: Any]
    let evidence = payload?["evidence"] as? [String: Any]
    let router = LanguageModelSession(instructions: """
    Select a visualization for the latest analytics question. General signup conversion and stage dropoff questions use funnel. Requests to compare acquisition sources or channels use channels. Change over days uses trend. Raw counts in a table use details. Unrelated questions use unsupported. Use earlier questions to resolve follow-ups.
    """)
    let context = request.history.map { $0.question + "\n" + $0.answer }.joined(separator: "\n")
    // Honor an explicitly requested chart or dimension before inferring an ambiguous follow-up.
    let question = request.question.lowercased()
    let cues: [(String, [String])] = [
        ("details", ["data table", "as a table", "raw counts", "detail rows"]),
        ("trend", ["line chart", "daily trend", "conversion trend", "over time", "day by day", "by day"]),
        ("channels", ["bar chart", "by channel", "which channel", "acquisition channel"]),
        ("funnel", ["funnel", "conversion by stage", "stage drop"])
    ]
    let requested = cues.filter { item in item.1.contains(where: question.contains) }
    let view: String
    if requested.count == 1 {
        view = requested[0].0
    } else {
        let selection = try await router.respond(to: "Earlier questions: \(context)\nLatest question: \(request.question)", generating: ViewKind.self, options: GenerationOptions(sampling: .greedy))
        view = String(describing: selection.content)
    }
    func send(_ insight: String) throws {
        FileHandle.standardOutput.write(try JSONEncoder().encode(Packet(view: view, insight: insight)))
        FileHandle.standardOutput.write(Data([10]))
    }
    try send("")
    let facts = try JSONSerialization.data(withJSONObject: evidence?[view] ?? "No observations.", options: [.fragmentsAllowed,.sortedKeys])
    let task = switch view {
    case "trend": "State the first and last daily rates with their dates. Use only these supplied measurements. Leave arithmetic and peak-to-trough interpretations out."
    case "channels": "For channel comparisons identify the largest decline in percentage points when previous-period data exists."
    case "funnel": "For dropoff questions identify the largest stage drop and its rate."
    default: "Answer from the available observations."
    }
    let analyst = LanguageModelSession(instructions: """
    Give a concise answer in one or two plain English sentences. Use the computed observations provided. Preserve their stage names, units and direction of change. Do not infer causes. \(task) Avoid markdown.
    """)
    for try await update in analyst.streamResponse(to: "Latest question: \(request.question)\nComputed observations: \(String(decoding:facts,as:UTF8.self))", options: GenerationOptions(sampling: .greedy)) {
        try send(update.content)
    }
} catch {
    FileHandle.standardError.write(Data((error.localizedDescription + "\n").utf8))
    exit(1)
}

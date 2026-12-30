import UIKit
import WebKit

/// What the page can ask the app for: `await webkit.messageHandlers.dezoito.postMessage({what:'products'})`.
/// The page finds the app through `window.DZAPP`. An answer is a plain object. An error is one word, such as "cancelled".
@MainActor
final class Bridge: NSObject, WKScriptMessageHandlerWithReply {
    private let shop = Shop()
    private let google = GoogleLogin()
    private weak var screen: UIViewController?

    func attach(to content: WKUserContentController, screen: UIViewController) {
        self.screen = screen
        let about = "window.DZAPP={app:'ios',google:\(GoogleLogin.ready)}"
        content.addUserScript(WKUserScript(source: about, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        content.addScriptMessageHandler(self, contentWorld: .page, name: "dezoito")
    }

    func userContentController(_ content: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, GameViewController.isOurs(message.frameInfo.request.url),
              let body = message.body as? [String: Any], let what = body["what"] as? String else { return replyHandler(nil, "refused") }
        Task {
            do { replyHandler(try await answer(what, body), nil) }
            catch let problem as Problem { replyHandler(nil, problem.rawValue) }
            catch { replyHandler(nil, (error as? URLError) == nil ? "failed" : "offline") }
        }
    }

    private func answer(_ what: String, _ body: [String: Any]) async throws -> Any {
        switch what {
        case "products": return try await shop.products()
        case "buy":
            guard let id = body["id"] as? String, let owner = (body["owner"] as? String).flatMap(UUID.init) else { throw Problem.refused }
            return try await shop.buy(id, owner: owner)
        case "finish":
            guard let id = body["id"] as? String, let number = UInt64(id) else { throw Problem.refused }
            await shop.finish(number)
            return true
        case "unfinished": return await shop.unfinished()
        case "restore": return try await shop.restore()
        case "manage":
            guard let scene = screen?.view.window?.windowScene else { throw Problem.failed }
            try await shop.manage(in: scene)
            return true
        case "google":
            guard let window = screen?.view.window else { throw Problem.failed }
            return try await google.signIn(over: window)
        default: throw Problem.refused
        }
    }
}

enum Problem: String, Error { case cancelled, failed, offline, refused, pending }

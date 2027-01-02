import CoreHaptics
import UIKit
import StoreKit
import WebKit

/// What the page can ask the app for: `await webkit.messageHandlers.dezoito.postMessage({what:'products'})`.
/// The page finds the app through `window.DZAPP`. An answer is a plain object. An error is one word, such as "cancelled".
@MainActor
final class Bridge: NSObject, WKScriptMessageHandlerWithReply {
    private let shop = Shop()
    private let google = GoogleLogin()
    private weak var screen: UIViewController?

    /// iPads can't play haptics, and the page then hides its Vibration switch. The simulator can't either, but tests the switch.
    private static var haptics: Bool {
        #if targetEnvironment(simulator)
        return true
        #else
        return CHHapticEngine.capabilitiesForHardware().supportsHaptics
        #endif
    }
    private let light = UIImpactFeedbackGenerator(style: .light)
    private let win = UINotificationFeedbackGenerator()

    func attach(to content: WKUserContentController, screen: UIViewController) {
        self.screen = screen
        let about = "window.DZAPP={app:'ios',google:\(GoogleLogin.ready),remind:true,haptics:\(Self.haptics)}"
        for script in [about, Self.edges] {
            content.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        content.addScriptMessageHandler(self, contentWorld: .page, name: "dezoito")
    }

    func userContentController(_ content: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, GameViewController.isOurs(message.frameInfo.request.url),
              let body = message.body as? [String: Any], let what = body["what"] as? String else { return replyHandler(nil, "refused") }
        Task {
            do { replyHandler(try await answer(what, body), nil) }
            catch let problem as Problem { replyHandler(nil, problem.rawValue) }
            catch { replyHandler(nil, Self.word(for: error)) }
        }
    }

    /// "offline", or "failed" with Apple's own reason behind it, which the page shows so that a player can tell us.
    private static func word(for error: Error) -> String {
        var reason = error
        switch error as? StoreKitError {
        case .networkError?: return "offline"
        case .userCancelled?: return Problem.cancelled.rawValue
        case .systemError(let inner)?: reason = inner
        case let other?: return "failed: StoreKit \(other)"
        case nil: break
        }
        if reason is URLError { return "offline" }
        if let refused = reason as? Product.PurchaseError { return "failed: purchase \(refused)" }
        return "failed: \((reason as NSError).domain) \((reason as NSError).code)"
    }

    /// The page keeps clear of the clock and the home bar. Its background fades into one color at the edges, and the app fills
    /// the rest of the screen with that color, the middle one of the background the player picked.
    private static let edges = """
    addEventListener('DOMContentLoaded',()=>{const sky=document.getElementById('sky')||document.body,page=document.documentElement;let last='';
      const plain=()=>'#'+(getComputedStyle(document.body).backgroundColor.match(/\\d+/g)||[7,48,95]).slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join('');
      const tell=()=>{const c=(getComputedStyle(sky).getPropertyValue('--g').match(/#[0-9a-f]{6}/gi)||[])[1]||plain();if(c==last)return;last=c;
        page.style.setProperty('--edge',c);webkit.messageHandlers.dezoito.postMessage({what:'edge',color:c}).catch(()=>{})};
      const look=document.createElement('style');look.textContent='#sky::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 48px 16px var(--edge)}';
      document.head.append(look);tell();new MutationObserver(tell).observe(page,{attributes:true,attributeFilter:['data-bg']})})
    """

    private func answer(_ what: String, _ body: [String: Any]) async throws -> Any {
        switch what {
        case "products": return try await shop.products()
        case "buy":
            guard let id = body["id"] as? String, let owner = (body["owner"] as? String).flatMap(UUID.init) else { throw Problem.refused }
            return try await shop.buy(id, owner: owner, in: screen?.view.window?.windowScene)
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
        case "edge":
            guard let hex = body["color"] as? String, hex.count == 7, let number = Int(hex.dropFirst(), radix: 16) else { throw Problem.refused }
            screen?.view.backgroundColor = UIColor(red: CGFloat(number >> 16) / 255, green: CGFloat(number >> 8 & 255) / 255, blue: CGFloat(number & 255) / 255, alpha: 1)
            return true
        case "haptic":
            // The same light tap for every entry, right or wrong (haptics/haptics.js). iOS leaves it out if the player turned off System Haptics.
            switch body["kind"] as? String {
            case "tap": light.impactOccurred(); light.prepare()
            case "win": win.notificationOccurred(.success)
            default: throw Problem.refused
            }
            return true
        case "google":
            guard let window = screen?.view.window else { throw Problem.failed }
            return try await google.signIn(over: window)
        case "remind":
            guard let on = body["on"] as? Bool, let hour = body["hour"] as? Int, let minute = body["minute"] as? Int,
                  (0..<24).contains(hour), (0..<60).contains(minute) else { throw Problem.refused }
            return try await Reminder.shared.set(on: on, hour: hour, minute: minute, solved: body["solved"] as? String, ask: body["ask"] as? Bool ?? false)
        case "notices":
            guard let url = URL(string: UIApplication.openNotificationSettingsURLString) else { throw Problem.failed }
            return await UIApplication.shared.open(url)
        default: throw Problem.refused
        }
    }
}

enum Problem: String, Error { case cancelled, failed, offline, refused, pending }

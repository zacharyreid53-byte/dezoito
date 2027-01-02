import AuthenticationServices
import CryptoKit
import UIKit

/// Google refuses its sign-in page inside a web view, so the app opens it in the system's own sign-in window and gives the page the result.
/// Google's steps for apps without a secret: https://developers.google.com/identity/protocols/oauth2/native-app
@MainActor
final class GoogleLogin: NSObject, ASWebAuthenticationPresentationContextProviding {
    /// The app's own number at Google, GOOGLE_CLIENT in Dezoito.xcodeproj. It isn't a secret. Empty until the app is registered in Firebase.
    static let client = Bundle.main.object(forInfoDictionaryKey: "GoogleClient") as? String ?? ""
    static var ready: Bool { client.hasSuffix(".apps.googleusercontent.com") }

    private var window: UIWindow?
    private var session: ASWebAuthenticationSession?

    func signIn(over window: UIWindow) async throws -> [String: Any] {
        guard Self.ready else { throw Problem.refused }
        self.window = window
        let scheme = Self.client.split(separator: ".").reversed().joined(separator: ".")
        let back = scheme + ":/signed-in", secret = random(), state = random()
        let challenge = Data(SHA256.hash(data: Data(secret.utf8))).urlSafe
        var ask = URLComponents(string: "https://accounts.google.com/o/oauth2/v2/auth")!
        ask.queryItems = ["client_id": Self.client, "redirect_uri": back, "response_type": "code", "scope": "openid email",
                          "code_challenge": challenge, "code_challenge_method": "S256", "state": state, "prompt": "select_account"]
            .map { URLQueryItem(name: $0.key, value: $0.value) }

        let answer: URL = try await withCheckedThrowingContinuation { done in
            let session = ASWebAuthenticationSession(url: ask.url!, callbackURLScheme: scheme) { url, error in
                if let url { done.resume(returning: url) }
                else { done.resume(throwing: (error as? ASWebAuthenticationSessionError)?.code == .canceledLogin ? Problem.cancelled : Problem.failed) }
            }
            session.presentationContextProvider = self
            self.session = session
            if !session.start() { session.cancel() }
        }
        session = nil
        let parts = URLComponents(url: answer, resolvingAgainstBaseURL: false)?.queryItems ?? []
        func part(_ name: String) -> String? { parts.first { $0.name == name }?.value }
        if part("error") == "access_denied" { throw Problem.cancelled }
        guard part("state") == state, let code = part("code") else { throw Problem.failed }

        var form = URLComponents()
        form.queryItems = ["client_id": Self.client, "code": code, "code_verifier": secret, "grant_type": "authorization_code", "redirect_uri": back]
            .map { URLQueryItem(name: $0.key, value: $0.value) }
        var request = URLRequest(url: URL(string: "https://oauth2.googleapis.com/token")!)
        request.httpMethod = "POST"
        request.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        request.httpBody = form.percentEncodedQuery?.replacingOccurrences(of: "+", with: "%2B").data(using: .utf8)
        let (data, _) = try await URLSession.shared.data(for: request)
        struct Tokens: Decodable { let id_token: String }
        guard let tokens = try? JSONDecoder().decode(Tokens.self, from: data) else { throw Problem.failed }
        return ["idToken": tokens.id_token]
    }

    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor { window ?? ASPresentationAnchor() }

    private func random() -> String { Data((0..<32).map { _ in UInt8.random(in: 0...255) }).urlSafe }
}

private extension Data {
    var urlSafe: String {
        base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }
}

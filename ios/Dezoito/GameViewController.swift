import UIKit
import WebKit

/// Shows the website full screen. The game itself isn't in the app, so publishing the website updates the app too.
/// The site keeps an offline copy (app/sw.js), which works here because dezoito.web.app is listed in WKAppBoundDomains.
final class GameViewController: UIViewController {
    static let home: URL = {
        #if DEBUG
        if let test = ProcessInfo.processInfo.environment["DZ_SITE"], let url = URL(string: test) { return url }
        #endif
        return URL(string: "https://dezoito.web.app/")!
    }()

    private var web: WKWebView!
    private let bridge = Bridge()
    private let cover = UIImageView(image: UIImage(named: "Mark"))
    private let offline = UIStackView()
    /// Whether a page has been shown. If a later one can't load, the one on screen stays.
    private var opened = false

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "Sky")

        let settings = WKWebViewConfiguration()
        settings.limitsNavigationsToAppBoundDomains = true
        settings.allowsInlineMediaPlayback = true
        settings.mediaTypesRequiringUserActionForPlayback = []
        bridge.attach(to: settings.userContentController, screen: self)
        web = WKWebView(frame: .zero, configuration: settings)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)

        cover.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(cover)
        buildOffline()

        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: safe.topAnchor),
            web.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
            cover.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            cover.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            offline.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            offline.leadingAnchor.constraint(equalTo: safe.leadingAnchor, constant: 32),
            offline.trailingAnchor.constraint(equalTo: safe.trailingAnchor, constant: -32),
        ])
        load()
        Reminder.shared.open = { [weak self] in self?.openDaily() }
    }

    /// A tapped reminder opens the daily from wherever the player was. The number makes it a new address: a change after # alone loads nothing.
    private func openDaily() {
        guard let url = URL(string: "?r=\(Int(Date().timeIntervalSince1970))#daily", relativeTo: Self.home) else { return }
        offline.isHidden = true
        web.load(URLRequest(url: url.absoluteURL, timeoutInterval: 20))
    }

    private func buildOffline() {
        let title = UILabel(), text = UILabel()
        title.text = "You’re offline"
        title.font = .preferredFont(forTextStyle: .title2)
        text.text = "Dezoito needs the internet the first time it opens. After that you can play without it."
        text.font = .preferredFont(forTextStyle: .body)
        for label in [title, text] {
            label.textColor = .white
            label.textAlignment = .center
            label.numberOfLines = 0
            label.adjustsFontForContentSizeCategory = true
            offline.addArrangedSubview(label)
        }
        var look = UIButton.Configuration.filled()
        look.title = "Try again"
        look.baseBackgroundColor = UIColor(red: 1, green: 0.847, blue: 0.239, alpha: 1)
        look.baseForegroundColor = UIColor(red: 0.075, green: 0.129, blue: 0.247, alpha: 1)
        look.cornerStyle = .capsule
        offline.addArrangedSubview(UIButton(configuration: look, primaryAction: UIAction { [weak self] _ in self?.load() }))
        offline.axis = .vertical
        offline.alignment = .center
        offline.spacing = 16
        offline.isHidden = true
        offline.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(offline)
    }

    private func load() {
        offline.isHidden = true
        cover.isHidden = false
        web.load(URLRequest(url: Self.home, timeoutInterval: 20))
    }

    private func failed(_ error: Error) {
        let e = error as NSError
        // A link that was opened outside, or a page replaced by the next one, isn't a failure.
        if e.domain == NSURLErrorDomain && e.code == NSURLErrorCancelled { return }
        if e.domain == "WebKitErrorDomain" && e.code == 102 { return }
        cover.isHidden = true
        offline.isHidden = opened
        web.isHidden = !opened
    }

    static func isOurs(_ url: URL?) -> Bool {
        guard let url else { return false }
        return url.scheme == home.scheme && url.host == home.host && url.port == home.port
    }
}

extension GameViewController: WKNavigationDelegate, WKUIDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = action.request.url
        // Only the game opens in here. Any other link, such as an email address, opens in its own app.
        if action.targetFrame?.isMainFrame == false || Self.isOurs(url) || url?.scheme == "about" { return decisionHandler(.allow) }
        decisionHandler(.cancel)
        if let url, action.navigationType == .linkActivated, ["https", "mailto"].contains(url.scheme) { UIApplication.shared.open(url) }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        opened = true
        cover.isHidden = true
        offline.isHidden = true
        web.isHidden = false
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { failed(error) }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { failed(error) }

    /// iOS can stop a web page to free memory while the app is in the background.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        opened = false
        if Self.isOurs(webView.url) { webView.reload() } else { load() }
    }
}

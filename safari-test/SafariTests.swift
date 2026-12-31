import XCTest

/// Pictures of the website in the simulated iPhone's own Safari. Each folder v/NAME is one way to draw the page.
@available(iOS 16.4, *)
final class PlayTests: XCTestCase {
    func shot(_ name: String) {
        let picture = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        picture.name = name; picture.lifetime = .keepAlways; add(picture)
    }
    func testPictures() throws {
        let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        safari.launch(); sleep(4)
        for v in (try String(contentsOf: URL(string: "http://localhost:8150/list.txt")!, encoding: .utf8)).split(separator: "\n") {
            safari.open(URL(string: "http://localhost:8150/\(v)/index.html#extras")!); sleep(6)
            for label in ["Continue", "Not Now", "Close"] where safari.buttons[label].exists { safari.buttons[label].tap(); sleep(1) }
            shot("\(v)-1-arcade")
            let a = safari.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.6)), b = safari.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.565))
            a.press(forDuration: 0.05, thenDragTo: b, withVelocity: .slow, thenHoldForDuration: 0.3); sleep(1)
            shot("\(v)-2-nudged")
            safari.swipeUp(); sleep(2)
            shot("\(v)-3-scrolled")
            for name in ["Daily", "Community", "Traditional", "Arcade"] {
                let b = safari.webViews.buttons[name].firstMatch
                if b.exists { b.tap(); sleep(2); shot("\(v)-4-\(name)") }
            }
            safari.open(URL(string: "http://localhost:8150/\(v)/bonus-swap.html")!); sleep(5); shot("\(v)-5-swap")
            safari.open(URL(string: "http://localhost:8150/\(v)/bonus-christmas.html")!); sleep(5); shot("\(v)-7-christmas")
            safari.open(URL(string: "http://localhost:8150/\(v)/lesson.html")!); sleep(5); shot("\(v)-6-lesson")
        }
    }
}

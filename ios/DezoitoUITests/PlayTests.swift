import StoreKitTest
import XCTest

/// Opens the app on a simulated iPhone against ios/test/server.js: the finished website from dist/, always signed in, with a stand-in
/// for the payment server. StoreKitTest plays the App Store, with the products in Products.storekit.
final class PlayTests: XCTestCase {
    let site = "http://localhost:8150/"

    override func setUp() { continueAfterFailure = false }

    func open(_ address: String? = nil) -> XCUIApplication {
        let app = XCUIApplication()
        app.launchEnvironment["DZ_SITE"] = address ?? site
        app.launch()
        return app
    }

    /// Opens a section with the bar at the bottom. On a busy build machine the page is there before it takes taps, so tap until it does.
    func section(_ name: String, shows: String, in app: XCUIApplication) {
        let there = app.webViews.descendants(matching: .any)[shows].firstMatch
        XCTAssertTrue(app.webViews.buttons[name].waitForExistence(timeout: 90))
        for _ in 0..<8 where !there.exists {
            app.webViews.buttons[name].tap()
            _ = there.waitForExistence(timeout: 12)
        }
        XCTAssertTrue(there.exists, name + " didn't open")
    }

    func shot(_ name: String) {
        let picture = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        picture.name = name
        picture.lifetime = .keepAlways
        add(picture)
    }

    /// Asks the test server. A new connection each time, and time enough for a busy build machine.
    func ask(_ path: String) throws -> String {
        var answer = "", problem: Error?
        let session = URLSession(configuration: .ephemeral)
        defer { session.invalidateAndCancel() }
        let wait = expectation(description: path)
        session.dataTask(with: URL(string: site + path)!) { data, _, error in
            problem = error
            answer = data.flatMap { String(data: $0, encoding: .utf8) } ?? ""
            wait.fulfill()
        }.resume()
        self.wait(for: [wait], timeout: 90)
        if let problem { throw problem }
        return answer
    }

    func test1NoInternetTheFirstTime() {
        let app = open("http://localhost:8151/")
        XCTAssertTrue(app.staticTexts["You’re offline"].waitForExistence(timeout: 30))
        shot("0-offline-first-time")
    }

    func test2PlayAndBuy() throws {
        let store = try SKTestSession(configurationFileNamed: "Products")
        store.resetToDefaultState()
        store.clearTransactions()
        store.disableDialogs = true
        let app = open()
        XCTAssertTrue(app.webViews.buttons["Arcade"].waitForExistence(timeout: 60))
        sleep(2)
        shot("1-home")
        section("Arcade", shows: "Boss Board", in: app)
        let unlock = app.webViews.descendants(matching: .any)["Unlock Shaped Play for $1.99"].firstMatch
        XCTAssertTrue(unlock.waitForExistence(timeout: 60), "Apple's price is missing")
        shot("2-arcade")
        unlock.tap()
        // The window's own button. The one in the list opens a window, so iOS doesn't call it a button.
        let pay = app.webViews.buttons["Unlock Shaped Play for $1.99"].firstMatch
        XCTAssertTrue(pay.waitForExistence(timeout: 10))
        shot("3-buy")
        pay.tap()
        // The simulated App Store can take long to answer on a busy build machine; the button stays dimmed until then.
        XCTAssertTrue(app.webViews.staticTexts["Thank you! Shaped Play is unlocked, for good."].waitForExistence(timeout: 120), "the purchase didn't finish")
        shot("4-bought")
        // The proof carries the player's number and the right product, and nothing is left waiting at Apple.
        let sent = try ask("test/proof")
        XCTAssertTrue(sent.contains("app.web.dezoito.shapes") && sent.lowercased().contains("b35f5578-6f2f-5df5-87fb-49a597de4053"), sent)
    }

    func test3WithoutInternetAfterwards() throws {
        let app = open()
        XCTAssertTrue(app.webViews.buttons["Arcade"].waitForExistence(timeout: 60))
        section("Arcade", shows: "Boss Board", in: app)
        app.webViews.links["Play free"].firstMatch.tap()
        sleep(4)
        shot("8-game-page")
        app.terminate()
        defer { _ = try? ask("test/on") }
        XCTAssertTrue(try ask("test/off").contains("true"))
        app.launch()
        XCTAssertTrue(app.webViews.buttons["Arcade"].waitForExistence(timeout: 60), "the offline copy didn't open")
        shot("5-offline")
    }

    func test4Sideways() {
        let app = open()
        XCTAssertTrue(app.webViews.buttons["Arcade"].waitForExistence(timeout: 60))
        app.webViews.buttons["Start"].firstMatch.tap()
        sleep(5)
        shot("7-playing")
        XCUIDevice.shared.orientation = .landscapeLeft
        sleep(2)
        shot("6-sideways")
        XCUIDevice.shared.orientation = .portrait
    }
}

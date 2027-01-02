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

    /// Scrolls until the thing is clear of the bar at the bottom, then taps it.
    func press(_ thing: XCUIElement, in app: XCUIApplication) {
        for _ in 0..<6 where !thing.isHittable {
            if thing.frame.midY > app.frame.midY { app.swipeUp(velocity: .slow) } else { app.swipeDown(velocity: .slow) }
            sleep(1)
        }
        thing.tap()
    }

    /// The free games in the Arcade all say Play free, so look for the one beside the name.
    func playFree(_ game: String, in app: XCUIApplication) {
        let name = app.webViews.staticTexts[game].firstMatch
        XCTAssertTrue(name.waitForExistence(timeout: 20), game + " is missing")
        let links = app.webViews.links.matching(identifier: "Play free")
        guard let link = links.allElementsBoundByIndex.first(where: { abs($0.frame.midY - name.frame.midY) < 30 }) else { return XCTFail("no Play free beside " + game) }
        press(link, in: app)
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
        press(unlock, in: app)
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
        playFree("Swap", in: app)
        sleep(4)
        shot("8-game-page")
        app.terminate()
        defer { _ = try? ask("test/on") }
        XCTAssertTrue(try ask("test/off").contains("true"))
        app.launch()
        XCTAssertTrue(app.webViews.buttons["Arcade"].waitForExistence(timeout: 60), "the offline copy didn't open")
        shot("5-offline")
    }

    func test5Vibration() {
        let app = open()
        XCTAssertTrue(app.webViews.buttons["Arcade"].waitForExistence(timeout: 60))
        let label = app.webViews.descendants(matching: .any)["Vibration"].firstMatch
        for _ in 0..<8 where !label.exists {
            // It opens a window, so iOS doesn't call it a button.
            let gear = app.webViews.descendants(matching: .any)["Settings"].firstMatch
            if gear.waitForExistence(timeout: 12) { gear.tap() }
            _ = label.waitForExistence(timeout: 12)
        }
        XCTAssertTrue(label.exists, "the app doesn't offer haptics to the page")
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

    /// Turns the daily reminder on, allows notifications, leaves the app, and taps the reminder when it comes.
    func test6Reminder() {
        let app = XCUIApplication(), phone = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        app.launchEnvironment["DZ_SITE"] = site
        app.launchEnvironment["DZ_REMIND"] = "15" // a reminder after 15 seconds too, because the real one comes tomorrow
        app.launch()
        // By name alone: a button that opens a window is not a button to iOS. Closed windows are listed too, as "Settings, web dialog".
        func named(_ start: String) -> XCUIElement { app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@ AND NOT label CONTAINS 'web dialog'", start)).firstMatch }
        XCTAssertTrue(named("Settings").waitForExistence(timeout: 90))
        let row = named("Daily puzzle reminder")
        for _ in 0..<8 where !row.exists {
            named("Settings").tap()
            _ = row.waitForExistence(timeout: 12)
        }
        press(row, in: app)
        let allow = phone.alerts.buttons["Allow"]
        XCTAssertTrue(allow.waitForExistence(timeout: 30), "iOS didn't ask about notifications")
        shot("9-reminder-question")
        allow.tap()
        XCTAssertTrue(named("Remind me at").waitForExistence(timeout: 20))
        sleep(1)
        shot("10-reminder-on")
        XCUIDevice.shared.press(.home)
        let banner = phone.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", "Today’s puzzle is ready")).firstMatch
        XCTAssertTrue(banner.waitForExistence(timeout: 60), "the reminder didn't come")
        shot("11-reminder")
        banner.tap()
        XCTAssertTrue(named("Past daily puzzles").waitForExistence(timeout: 60), "the reminder didn't open the daily")
        sleep(2)
        shot("12-daily")
    }
}

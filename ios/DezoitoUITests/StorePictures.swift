import StoreKitTest
import XCTest

/// Not a test of the game: takes the pictures for the App Store, and the one that Apple's review wants of each thing for sale.
/// ios.yml runs it on the largest iPhone, before PlayTests buys anything.
final class StorePictures: XCTestCase {
    var app: XCUIApplication!
    var store: SKTestSession!

    override func setUpWithError() throws {
        continueAfterFailure = false
        // Without the simulated App Store there are no prices in the pictures.
        store = try SKTestSession(configurationFileNamed: "Products")
        store.resetToDefaultState()
        store.clearTransactions()
        store.disableDialogs = true
        app = XCUIApplication()
        app.launchEnvironment["DZ_SITE"] = "http://localhost:8150/"
        app.launch()
        XCTAssertTrue(app.webViews.buttons["Arcade"].waitForExistence(timeout: 90))
        sleep(8) // a busy build machine draws the first screen late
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
        sleep(2)
        let picture = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        picture.name = name
        picture.lifetime = .keepAlways
        add(picture)
    }

    func tap(_ label: String) {
        let thing = app.webViews.descendants(matching: .any)[label].firstMatch
        XCTAssertTrue(thing.waitForExistence(timeout: 20), label + " is missing")
        press(thing, in: app)
    }

    func test1Game() {
        section("Traditional", shows: "Puzzle 1 of 50", in: app)
        shot("store-1-home")
        tap("Start")
        sleep(2)
        shot("store-2-playing")
    }

    func test2Arcade() {
        section("Arcade", shows: "Boss Board", in: app)
        XCTAssertTrue(app.webViews.descendants(matching: .any)["Unlock Shaped Play for $1.99"].firstMatch.waitForExistence(timeout: 60), "Apple's price is missing")
        shot("store-3-arcade")
        playFree("Swap", in: app)
        sleep(3)
        tap("Done") // the rules, shown the first time
        shot("store-4-swap")
    }

    func test3Daily() {
        section("Daily", shows: "See where you rank", in: app)
        shot("store-5-daily")
    }

    func test4ForSale() {
        section("Traditional", shows: "Puzzle 1 of 50", in: app) // the app opens on the section used last
        tap("Next puzzle")
        tap("Next puzzle")
        XCTAssertTrue(app.webViews.buttons["Unlock them all for $4.99"].waitForExistence(timeout: 20))
        shot("sale-trad")
        tap("Done")
        section("Arcade", shows: "Boss Board", in: app)
        tap("Unlock Shaped Play for $1.99")
        XCTAssertTrue(app.webViews.buttons["Done"].waitForExistence(timeout: 20), "the window didn't open") // a busy build machine draws it late
        shot("sale-shapes")
        tap("Done")
        tap("Unlock every game")
        XCTAssertTrue(app.webViews.buttons["Start my free trial"].waitForExistence(timeout: 20))
        shot("sale-monthly")
    }
}

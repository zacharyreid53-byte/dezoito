import XCTest

/// Not a test of the game: takes the pictures for the App Store, and the one that Apple's review wants of each thing for sale.
/// ios.yml runs it on the largest iPhone, before PlayTests buys anything.
final class StorePictures: XCTestCase {
    var app: XCUIApplication!

    override func setUp() {
        continueAfterFailure = false
        app = XCUIApplication()
        app.launchEnvironment["DZ_SITE"] = "http://localhost:8150/"
        app.launch()
        XCTAssertTrue(app.webViews.buttons["Arcade"].waitForExistence(timeout: 90))
        sleep(2)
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
        thing.tap()
    }

    func test1Game() {
        shot("store-1-home")
        tap("Start")
        sleep(2)
        shot("store-2-playing")
    }

    func test2Arcade() {
        tap("Arcade")
        shot("store-3-arcade")
        app.webViews.links["Play free"].firstMatch.tap()
        sleep(3)
        shot("store-4-swap")
    }

    func test3Daily() {
        tap("Daily")
        shot("store-5-daily")
    }

    func test4ForSale() {
        tap("Next puzzle")
        tap("Next puzzle")
        XCTAssertTrue(app.webViews.buttons["Unlock them all for $4.99"].waitForExistence(timeout: 20))
        shot("sale-trad")
        tap("Done")
        tap("Arcade")
        for (name, file) in [("Color Dezoito", "color"), ("Wild Sums", "mystery"), ("Minesweeper", "mines"), ("Shaped Play", "shapes")] {
            tap("Unlock \(name) for $1.99")
            shot("sale-" + file)
            tap("Done")
        }
        tap("Unlock every game")
        XCTAssertTrue(app.webViews.buttons["Start my free trial"].waitForExistence(timeout: 20))
        shot("sale-monthly")
    }
}

import UIKit
import UserNotifications

/// The daily puzzle reminder. The phone itself keeps it, so nothing is sent to a server and it works without internet.
/// The page (remind/remind.js) says what it should be each time it opens and when the daily is solved.
@MainActor
final class Reminder: NSObject, UNUserNotificationCenterDelegate {
    static let shared = Reminder()
    /// How many days ahead are planned. Someone who stays away longer than this isn't reminded any more.
    private static let days = 14
    private let center = UNUserNotificationCenter.current()
    private var latest = 0

    /// What a tap on a reminder does. A tap can come before the screen is there.
    var open: (() -> Void)? { didSet { if tapped { tapped = false; open?() } } }
    private var tapped = false

    /// Plans the coming days at this time, without the day that is already solved. Answers "on", "off" or "denied".
    /// Only `ask` may bring up Apple's question, and Apple shows it only once.
    func set(on: Bool, hour: Int, minute: Int, solved: String?, ask: Bool) async throws -> String {
        latest += 1
        let mine = latest
        guard on else { clear(); return "off" }
        var status = await center.notificationSettings().authorizationStatus
        if status == .notDetermined {
            guard ask else { return "denied" }
            _ = try await center.requestAuthorization(options: [.alert, .sound])
            status = await center.notificationSettings().authorizationStatus
        }
        // A newer wish came in while this one was waiting
        guard mine == latest else { return status == .denied ? "denied" : "on" }
        clear()
        guard status != .denied, status != .notDetermined else { return "denied" }
        let calendar = Calendar(identifier: .gregorian), now = Date()
        for ahead in 0..<Self.days {
            guard let day = calendar.date(byAdding: .day, value: ahead, to: now) else { continue }
            var at = calendar.dateComponents([.year, .month, .day], from: day)
            let name = String(format: "%04d-%02d-%02d", at.year!, at.month!, at.day!)
            if name == solved { continue }
            at.calendar = calendar
            at.hour = hour
            at.minute = minute
            plan(name, UNCalendarNotificationTrigger(dateMatching: at, repeats: false))
        }
        #if DEBUG
        // For the test, which can't wait until tomorrow
        if let soon = ProcessInfo.processInfo.environment["DZ_REMIND"].flatMap(Double.init) {
            plan("test", UNTimeIntervalNotificationTrigger(timeInterval: soon, repeats: false))
        }
        #endif
        return "on"
    }

    private func plan(_ name: String, _ trigger: UNNotificationTrigger) {
        let content = UNMutableNotificationContent()
        content.title = "Today’s puzzle is ready"
        content.body = "Tap to play the daily puzzle."
        content.sound = .default
        content.threadIdentifier = "daily"
        center.add(UNNotificationRequest(identifier: "daily-" + name, content: content, trigger: trigger))
    }

    /// Also takes old reminders off the lock screen.
    private func clear() {
        center.removeAllPendingNotificationRequests()
        center.removeAllDeliveredNotifications()
    }

    /// While the game is open, a reminder would only be in the way.
    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler done: @escaping (UNNotificationPresentationOptions) -> Void) { done([]) }

    nonisolated func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler done: @escaping () -> Void) {
        let tap = response.actionIdentifier == UNNotificationDefaultActionIdentifier
        DispatchQueue.main.async {
            if tap { Reminder.shared.wasTapped() }
            done()
        }
    }

    private func wasTapped() {
        if let open { open() } else { tapped = true }
    }
}

import StoreKit
import UIKit

/// Purchases through Apple. What a player owns is decided by the payment server (payments/functions/apple.js), so it opens on the
/// website and in the Android app too. This part shows Apple's prices, asks Apple for the payment, and passes on Apple's signed proof.
@MainActor
final class Shop {
    static let ids = ["monthly", "trad", "shapes"].map { "app.web.dezoito." + $0 }
    private var loaded: [String: Product] = [:]
    private var updates: Task<Void, Never>?

    init() {
        // A purchase approved later, by a parent for example, arrives here. It stays unfinished until the page has sent it to the server.
        updates = Task { for await _ in Transaction.updates {} }
    }
    deinit { updates?.cancel() }

    func products() async throws -> [[String: Any]] {
        // Right after the app opens, the App Store sometimes answers with nothing. Then ask again, a little later each time.
        for pause in [0, 1, 3, 8] where loaded.isEmpty {
            try await Task.sleep(for: .seconds(pause))
            do {
                for product in try await Product.products(for: Self.ids) { loaded[product.id] = product }
            } catch where pause < 8 {}
        }
        var list: [[String: Any]] = []
        for id in Self.ids {
            guard let product = loaded[id] else { continue }
            var row: [String: Any] = ["id": id, "price": product.displayPrice]
            if let plan = product.subscription { row["free"] = plan.introductoryOffer == nil ? false : await plan.isEligibleForIntroOffer }
            list.append(row)
        }
        return list
    }

    /// owner: the number the server gave this Dezoito account. Apple signs it into the purchase, so it can't be moved to another account.
    func buy(_ id: String, owner: UUID, in scene: UIWindowScene?) async throws -> [String: Any] {
        if loaded[id] == nil { _ = try await products() }
        guard let product = loaded[id] else { throw Problem.failed }
        // Apple's payment sheet needs to know the window. From iOS 27 on, a purchase that doesn't say so can fail before the sheet shows.
        let result: Product.PurchaseResult
        if #available(iOS 17, *), let scene {
            result = try await product.purchase(confirmIn: scene, options: [.appAccountToken(owner)])
        } else {
            result = try await product.purchase(options: [.appAccountToken(owner)])
        }
        switch result {
        case .success(let result): return proof(result)
        case .userCancelled: throw Problem.cancelled
        case .pending: throw Problem.pending
        @unknown default: throw Problem.failed
        }
    }

    /// Paid for, but the server hasn't confirmed it yet: the connection dropped, or the app was closed too early.
    func unfinished() async -> [[String: Any]] {
        var list: [[String: Any]] = []
        for await result in Transaction.unfinished { list.append(proof(result)) }
        return list
    }

    func finish(_ number: UInt64) async {
        for await result in Transaction.unfinished where result.unsafePayloadValue.id == number { await result.unsafePayloadValue.finish() }
    }

    func restore() async throws -> [[String: Any]] {
        do { try await AppStore.sync() } catch StoreKitError.userCancelled { throw Problem.cancelled }
        var list: [[String: Any]] = []
        for await result in Transaction.currentEntitlements { list.append(proof(result)) }
        return list
    }

    func manage(in scene: UIWindowScene) async throws { try await AppStore.showManageSubscriptions(in: scene) }

    // The server checks Apple's signature itself, so an unverified result is passed on too and refused there.
    private func proof(_ result: VerificationResult<Transaction>) -> [String: Any] {
        ["id": String(result.unsafePayloadValue.id), "product": result.unsafePayloadValue.productID, "jws": result.jwsRepresentation]
    }
}

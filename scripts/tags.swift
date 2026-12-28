// Labels what's in each gallery photo, for the gallery search ("Search gallery").
//
// Writes src/gallery/assets/photos/tags.json, which src/gallery/lib/search.js reads. Run it again
// after adding or removing photos:
//
//     npm run photos:tags
//
// Uses Apple's on-device image classifier (Vision's VNClassifyImageRequest, about 1,300 labels such as
// `bride`, `bouquet`, `wedding_cake`, `sky`), so it needs macOS and the Xcode command line tools, and
// nothing is downloaded. A production gallery would instead store a multilingual image embedding per
// photo when it's uploaded and compare the query's embedding against them.

import Foundation
import Vision

let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent()
let dir = root.appendingPathComponent("src/gallery/assets/photos")
let out = dir.appendingPathComponent("tags.json")

let MIN_CONFIDENCE: Float = 0.15 // below this a label is mostly noise
let MAX_LABELS = 14              // per photo
let exts: Set<String> = ["jpg", "jpeg", "png", "webp", "avif"]

let files = (try FileManager.default.contentsOfDirectory(atPath: dir.path))
  .filter { exts.contains(($0 as NSString).pathExtension.lowercased()) }
  .sorted()

var photos: [String: [String: Double]] = [:]
for (i, name) in files.enumerated() {
  let req = VNClassifyImageRequest()
  do {
    try VNImageRequestHandler(url: dir.appendingPathComponent(name), options: [:]).perform([req])
  } catch {
    FileHandle.standardError.write("skip \(name): \(error)\n".data(using: .utf8)!)
    continue
  }
  let labels = (req.results ?? [])
    .filter { $0.confidence >= MIN_CONFIDENCE }
    .sorted { $0.confidence > $1.confidence }
    .prefix(MAX_LABELS)
  photos[name] = Dictionary(uniqueKeysWithValues: labels.map { ($0.identifier, (Double($0.confidence) * 100).rounded() / 100) })
  if (i + 1) % 50 == 0 { print("\(i + 1)/\(files.count)") }
}

let data = try JSONSerialization.data(withJSONObject: ["photos": photos], options: [.sortedKeys])
try data.write(to: out)
print("Wrote \(photos.count) photos to \(out.path)")

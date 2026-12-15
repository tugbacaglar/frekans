// Uygulama hedefine (App) bir Swift dosyası ekler: node scripts/add-app-file.mjs Dosya.swift
// Dosya ios/App/App/ klasöründe olmalı. Zaten ekliyse bir şey yapmaz.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { parse, build } from "@bacons/xcode/json";

const name = process.argv[2];
if (!name || !name.endsWith(".swift")) { console.error("Kullanım: node scripts/add-app-file.mjs Dosya.swift"); process.exit(1); }
const file = join(dirname(fileURLToPath(import.meta.url)), "..", "ios", "App", "App.xcodeproj", "project.pbxproj");
const proj = parse(readFileSync(file, "utf8")), O = proj.objects, P = O[proj.rootObject];
const app = O[P.targets.find((t) => O[t].name === "App")];
const group = O[P.mainGroup].children.find((c) => O[c].path === "App");
if (O[group].children.some((c) => O[c].path === name)) { console.log(name, "zaten projede."); process.exit(0); }
const id = (s) => "F12E5B" + createHash("sha1").update(s).digest("hex").slice(0, 18).toUpperCase(); // dosya adından sabit kimlik
const refId = id("ref:" + name), bfId = id("bf:" + name);
O[refId] = { isa: "PBXFileReference", lastKnownFileType: "sourcecode.swift", path: name, sourceTree: "<group>" };
O[bfId] = { isa: "PBXBuildFile", fileRef: refId };
O[group].children.push(refId);
O[app.buildPhases.find((p) => O[p].isa === "PBXSourcesBuildPhase")].files.push(bfId);
writeFileSync(file, build(proj));
console.log(name, "uygulama hedefine eklendi.");

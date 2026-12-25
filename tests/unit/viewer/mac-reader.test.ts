import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test(
  "the Mac reader limits both pipes and rejects stale selections",
  { skip: process.platform !== "darwin" },
  (t) => {
    const root = mkdtempSync(join(tmpdir(), "dashboard-reader-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    mkdirSync(join(root, "Helpers"));
    writeFileSync(
      join(root, "Helpers", "node"),
      `#!/bin/sh
read -r input || :
case "$input" in
  limit) head -c 1048576 /dev/zero ;;
  overflow) head -c 1048577 /dev/zero ;;
  errors) head -c 65536 /dev/zero >&2; printf ok ;;
  noisy) head -c 65537 /dev/zero >&2; printf ok ;;
  stall) exec sleep 15 ;;
  *) exit 1 ;;
esac
`,
      { mode: 0o700 },
    );
    const main = join(root, "Probe.swift");
    writeFileSync(
      main,
      `import Foundation
@main struct Probe {
 static func main() async throws {
  let root=URL(fileURLWithPath:CommandLine.arguments[1])
  func run(_ input:String, timeout:Double=5) async -> Data? {
   await Reader(contents:root,deadline:timeout).read(Data(input.utf8))
  }
  let limit=await run("limit")
  let overflow=await run("overflow")
  let errors=await run("errors")
  let noisy=await run("noisy")
  precondition(limit?.count==1048576 && overflow==nil)
  precondition(errors==Data("ok".utf8) && noisy==nil)
  let stall=await run("stall",timeout:0.15)
  precondition(stall==nil)
  let early=Reader(contents:root)
  early.cancel()
  let before=await early.read(Data("errors".utf8))
  precondition(before==nil)
  let cancel=Reader(contents:root)
  async let pending=cancel.read(Data("stall".utf8))
  try await Task.sleep(for:.milliseconds(150))
  cancel.cancel()
  let result=await pending
  precondition(result==nil)
  let malformed=try? Reply(Data("{}".utf8),action:"catalog")
  precondition(malformed==nil && integer(true)==nil && integer(-1)==nil)
  precondition(Selection.accepts(local:true,cloud:false))
  precondition(!Selection.accepts(local:true,cloud:true))
  precondition(!Selection.accepts(local:false,cloud:nil))
  precondition(!Selection.accepts(local:nil,cloud:nil))
  let report:Object=["operation":"test","symptom":"invalid-format","agent":"codex",
    "failed":"Read <span>","resolution":"Read text","reportedCheck":"Checked both",
    "evidence":"verified","created":10,"checked":20,"sameRevision":true,"approvals":1]
  func lessons(_ row:Object, learning:Bool=true, withheld:Int=0) -> Bool {
    Reply.valid(["items":[row],"learning":learning,"withheld":withheld] as Object,"lessons")
  }
  precondition(lessons(report,withheld:199))
  let token=String(repeating:"a",count:64)
  func reply(_ label:Any?, action:String="lessons") throws -> Bool {
    var data:Object=["checkoutId":token,"revisionId":token,"stamp":token,"events":true,
      "available":["catalog":true,"baseline":true,"daily":true,"reasons":true],
      "value":["learning":true,"withheld":0,"items":[report]] as Object]
    data["treeLabel"]=label
    if action=="catalog" { data["value"]=[Object]() }
    let bytes=try JSONSerialization.data(withJSONObject:["ok":true,"data":data] as Object)
    return (try? Reply(bytes,action:action)) != nil
  }
  let tag="abcd1234ef00"
  let accepted=try reply(tag)
  let catalog=try reply(nil,action:"catalog")
  let wrongAction=try reply(tag,action:"catalog")
  precondition(accepted && catalog && !wrongAction)
  for invalid:Any? in [nil,token,"abcd1234ef0","abcd1234ef0/","abcD1234ef00",123] {
    let accepted=try reply(invalid)
    precondition(!accepted)
  }
  precondition(!lessons(report,learning:false) && !lessons(report,withheld:200))
  let invalid: [(String,Any)] = [("task","extra"),("checked",9),("checked",NSNull()),
    ("sameRevision",1),("evidence","disputed"),("agent","unsupported"),("symptom","other"),
    ("operation","other"),("approvals",true),("approvals",21),("reportedCheck",["text"]),
    ("failed",String(repeating:"x",count:241)),("resolution","file/path")]
  for (key,value) in invalid {
    var row=report
    row[key]=value
    precondition(!lessons(row))
  }
  var uncertain=report
  uncertain["sameRevision"]=NSNull()
  uncertain["checked"]=NSNull()
  uncertain["approvals"]=0
  for state in ["reported","unavailable","disputed"] {
    uncertain["evidence"]=state
    precondition(lessons(uncertain))
  }
  uncertain["agent"]="codex-desktop"
  uncertain["evidence"]="unavailable"
  uncertain["approvals"]=20
  precondition(lessons(uncertain))
  uncertain["approvals"]=21
  precondition(!lessons(uncertain))
  var a=Activity()
  a.remember(["items":[["id":"r1"]]],request:[
    "filter":["tree":"t"],"kind":"checkpoint","query":"focus","offset":25,"checkout":"/x"
  ])
  let record=try a.request("record",["index":0],stamp:"s")
  precondition(record["id"] as? String=="r1" && record["stamp"] as? String=="s")
  precondition(record["filter"] as? [String:String]==["tree":"t"])
  precondition(record["kind"] as? String=="checkpoint" && record["query"] as? String=="focus")
  precondition(record["offset"]==nil && record["checkout"]==nil)
  precondition((try? a.request("record",["index":1],stamp:"s"))==nil)
  precondition((try? a.request("record",["index":0],stamp:nil))==nil)
  precondition((try? Activity().request("record",["index":0],stamp:"s"))==nil)
  let valid: Object=["filter":["tree":"t"],"offset":25]
  _=try a.request("records",valid,stamp:"s")
  let invalidRecords: [(String,Any)]=[("offset",5),("filter",["task":"t"]),("query",""),("kind","unknown")]
  for (key,value) in invalidRecords {
    var invalid=valid
    invalid[key]=value
    precondition((try? a.request("records",invalid,stamp:"s"))==nil)
  }
  precondition((try? a.request("explorer",["offset":3],stamp:"s"))==nil)
  let folder=try Folder(root)
  func offer(_ items:[Object],_ kind:String="pending",totals:Object?=nil,more:Bool=false,page:Int=0) throws -> LessonOffer {
   let counts:Object=totals ?? ["pending":kind=="pending" ? items.count : 0,"saved":kind=="saved" ? items.count : 0]
   let value:Object=["items":items,"more":more,"full":false,"withheld":1,"totals":counts]
   let data:Object=["value":value,"stamp":token,"checkoutId":token,"revisionId":token,
      "binding":token,"treeLabel":tag]
   return try LessonOffer(data:data,kind:kind,page:page,folder:root.path,checkout:folder)
  }
  let blocked:Object=["ref":token,"operation":"test","symptom":"timeout","agents":["claude"],
    "sameRevision":true,"problem":"A test timed out","fix":"Split the test",
    "check":"Ran both test cases","blocked":true]
  let other=String(repeating:"b",count:64)
  var allowed=blocked
  allowed["ref"]=other
  allowed["blocked"]=false
  let list=try offer([blocked,allowed])
  precondition(list.value["totals"] as? [String:Int]==["pending":2,"saved":0])
  let partial=try offer([allowed],totals:["pending":1,"saved":NSNull()])
  precondition((partial.value["totals"] as? Object)?["saved"] is NSNull)
  for invalid:Object in [[:],["pending":1],["pending":true,"saved":0],
    ["pending":NSNull(),"saved":0],["pending":1,"saved":-1],["pending":2,"saved":0],
    ["pending":1,"saved":0,"extra":0]] {
    precondition((try? offer([allowed],totals:invalid))==nil)
  }
  precondition((try? offer([allowed],more:true))==nil)
  _=try offer([allowed],totals:["pending":21,"saved":12345],page:1)
  let cards=list.value["items"] as! [Object]
  precondition(cards.count==2 && flag(cards[0]["blocked"])==true && flag(cards[1]["blocked"])==false)
  let publicFields:Set<String>=["operation","symptom","problem","agents","sameRevision","blocked"]
  precondition(cards.allSatisfy { Set($0.keys)==publicFields })
  precondition((try? list.opening(0))==nil)
  let open=try list.opening(1)
  precondition(open["ref"] as? String==other && open["blocked"]==nil)
  precondition((try? offer([blocked,blocked]))==nil)
  var missing=allowed
  missing["blocked"]=nil
  precondition((try? offer([missing]))==nil)
  for incorrect in [NSNull(),1,"false"] as [Any] {
    var bad=blocked
    bad["blocked"]=incorrect
    precondition((try? offer([bad]))==nil)
  }
  var saved=blocked
  saved["agents"]=[String]()
  saved["sameRevision"]=NSNull()
  precondition((try? offer([saved],"saved"))==nil)
  saved["blocked"]=false
  for (kind,original) in [("pending",allowed),("saved",saved)] {
    var injected=original
    injected["measurement"]="verified"
    precondition((try? offer([injected],kind))==nil)
    injected["sameRevision"]=nil
    precondition((try? offer([injected],kind))==nil)
    for (problem,preview) in [("First sentence. Private second sentence.","First sentence."),
      (String(repeating:"x",count:138)+"📄Private tail",String(repeating:"x",count:138)+"📄…")] {
      var candidate=original
      candidate["problem"]=problem
      let projected=try offer([candidate],kind)
      let cards=projected.value["items"] as! [Object]
      precondition(cards[0]["problem"] as? String==preview)
      let opening=try projected.opening(0)
      precondition(opening["ref"] as? String==original["ref"] as? String && opening["problem"]==nil)
    }
  }
  let forgotten=try offer([saved],"saved").opening(0)
  precondition(forgotten["ref"] as? String==token)
  func display(_ item:Object, _ kind:String, _ extra:Object) throws -> LessonPanelInput? {
    var frame=item.filter { !["ref","blocked"].contains($0.key) }
    frame["project"]="demo"
    frame["checkout"]="/Projects/demo"
    frame["folder"]="/Saved"
    frame["kind"]=kind
    frame["symptom"]="incomplete-result"
    frame.merge(extra) { _, replacement in replacement }
    return LessonPanelInput.parse(try JSONSerialization.data(withJSONObject:frame))
  }
  let savedWithoutResult=try display(saved,"saved",[:])
  let draft=try display(allowed,"pending",[:])
  precondition(savedWithoutResult==nil && draft != nil)
  for state in ["verified","compared","contradicted","unsupported","unavailable","unassociated"] {
    let result:Object=["measurement":state]
    let reader=try display(saved,"saved",result)
    let pending=try display(allowed,"pending",result)
    precondition(reader?.measurement?.rawValue==state && pending==nil)
  }
  for bad:Any in [NSNull(),false,1,"unknown","Verified",["verified"],["state":"compared"]] as [Any] {
    let reader=try display(saved,"saved",["measurement":bad])
    precondition(reader==nil)
  }
  for bad:Object in [["claim":"node-test-inventory/v1"],["raw":"unexpected"],
      ["operation":"build"],["symptom":"timeout"],["sameRevision":true],["correction":"fix"]] {
    var frame=bad
    frame["measurement"]="verified"
    let reader=try display(saved,"saved",frame)
    precondition(reader==nil)
  }
  var s=Selection()
  try s.select("project",folder:Folder(root))
  try s.select("saved",folder:Folder(root))
  try s.select("same")
  precondition(s.source("activity")==s.source("saved"))
  try s.select("default")
  precondition(s.source("activity")=="default" && s.source("saved") != "default")
  let initial=["checkoutId":"A","revisionId":"1","stamp":"first"]
  let changed=["checkoutId":"A","revisionId":"2","stamp":"second"]
  precondition(s.bind(initial,key:"saved"))
  precondition(!s.bind(changed,key:"activity"))
  try s.select("refresh")
  precondition(s.bind(changed,key:"activity"))
  precondition(!s.bind(["checkoutId":"B","revisionId":"2","stamp":"second"],key:"activity"))
  try s.select("close")
  precondition(s.source("saved")==nil && s.source("activity")==nil)
 }
}`,
    );
    const exe = join(root, "probe");
    const dir = "scripts/mac/dashboard/Native";
    execFileSync(
      "xcrun",
      [
        "swiftc",
        "-parse-as-library",
        ...[
          "Reader",
          "Selection",
          "Reply",
          "Activity",
          "Lessons",
          "LessonOffer",
          "LessonMeasurement",
          "LessonPanelInput",
        ].map((name) => join(dir, name + ".swift")),
        main,
        "-o",
        exe,
      ],
      { timeout: 90000 },
    );
    execFileSync(exe, [root], { timeout: 12000 });
  },
);

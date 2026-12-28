import type { Unit } from "./types";
import { LabGame } from "@/components/lab/LabGame";
import { Callout, Compare, Def } from "@/components/Blocks";
import { FlowMap } from "@/components/visuals/FlowMap";
import { BlitzGame, MatchGame, OrderGame, QuizGame, TypeGame } from "@/components/game/Games";
import { TerminalGame } from "@/components/game/TerminalGame";

const DEVICES: [string, string][] = [["laptop", "192.168.1.10"], ["printer", "192.168.1.20"], ["camera", "192.168.1.200"], ["web server", "203.0.113.5"]];
type M = "pick" | "fade" | "chg" | undefined;
const net = (...marks: M[]) => [{ id: "devices", name: "devices", badge: "", cols: ["device", "address"], rows: DEVICES, marks }];
const COLS = ["laptop to", "same network?", "sent to"];

/** SAMPLE UNIT: networking. Shows FlowMap, a YAML worksheet lab (LabGame lang="yaml") and a practice terminal. */
export const unitE: Unit = {
  letter: "E",
  slug: "ip-addresses-and-subnets",
  title: "IP Addresses and Subnets",
  phase: "Networking",
  icon: "🌐",
  pic: "globe",
  blurb: "How a computer decides who is a neighbor and who is far away.",
  walk: {
    title: "Your laptop prints a page, then opens a website",
    labels: { tables: "NETWORK", result: "DECISION" },
    steps: [
      { title: "Four devices", tag: "CONCEPT", tables: net("pick"), result: { cols: COLS, rows: [] }, body: <><p>Every device has an <b>IP address</b>. The laptop is <code>192.168.1.10/24</code>.</p><p>Before it sends anything, it asks: is the other device on <b>my</b> network?</p></> },
      { title: "Read the /24", tag: "MASK", tagTone: "gold", code: "192.168.1 | .10\nnetwork   | device", codeLabel: "ADDRESS", tables: net("pick"), result: { cols: COLS, rows: [] }, chip: "first 24 bits = network", body: <p><b>/24</b> means the first 24 bits, the first three numbers, name the network. The last number names the device.</p> },
      { title: "The printer is a neighbor", tag: "LOCAL", tagTone: "green", tables: net("pick", "pick"), result: { cols: COLS, rows: [["printer", "yes", "printer, directly"]], marks: ["new"] }, body: <p>Both addresses start with <b>192.168.1</b>. Same network, so the laptop sends the page straight to the printer.</p> },
      { title: "The website is far away", tag: "REMOTE", tagTone: "red", tables: net("pick", undefined, undefined, "pick"), result: { cols: COLS, rows: [["printer", "yes", "printer, directly"], ["web server", "no", "router"]], marks: [undefined, "new"] }, body: <p><b>203.0.113</b> is a different network. The laptop hands the data to its <b>router</b>, also called the default gateway.</p> },
      { title: "Cut the network in half", tag: "SUBNET", tagTone: "violet", tables: net("pick", "pick", "chg", "fade"), result: { cols: COLS, rows: [["printer", "yes", "printer, directly"], ["camera", "no", "router"]], marks: [undefined, "new"] }, chip: "now /25: .0 to .127", body: <><p>Now everyone changes from /24 to <b>/25</b>. The laptop&apos;s network ends at .127.</p><p>The camera at .200 is in the other half. Same building, different network.</p></> },
    ],
  },
  steps: [
    {
      title: "What the slash means", summary: "Bigger number, smaller network", pic: "label",
      body: (
        <>
          <Def term="Subnet">is a block of addresses that belong together, written like <code>10.0.0.0/24</code>.</Def>
          <Compare head={["Slash", "Addresses", "For devices", "Mask"]} rows={[["/24", "256", "254", "255.255.255.0"], ["/25", "128", "126", "255.255.255.128"], ["/26", "64", "62", "255.255.255.192"], ["/27", "32", "30", "255.255.255.224"]]} />
          <Callout icon="!"><b>Two addresses are taken.</b> The first is the name of the network and the last is the broadcast address, which reaches everyone. That is why 256 leaves 254.</Callout>
          <TypeGame id="E-count" title="Count the addresses" label="SUBNET" questions={[
            { q: "How many devices fit?", code: "10.0.0.0/26", answers: ["62"], why: "64 addresses minus 2" },
            { q: "What is the broadcast address?", code: "10.0.0.0/25", answers: ["10.0.0.127"], why: "It holds .0 to .127" },
            { q: "Which address names the network of this device?", code: "192.168.1.77/26", answers: ["192.168.1.64"], why: "Blocks of 64 start at .0, .64, .128 and .192" },
          ]} />
        </>
      ),
    },
    {
      title: "Follow a packet", summary: "Laptop to website", pic: "satellite",
      body: (
        <>
          <FlowMap title="Opening a website" width={860} height={300}
            groups={[{ label: "HOME NETWORK 192.168.1.0/24", x: 10, y: 40, w: 470, h: 210, tone: "sky" }]}
            nodes={[
              { id: "pc", label: "Laptop", sub: ".10", kind: "laptop", x: 30, y: 100 },
              { id: "sw", label: "Switch", sub: "joins neighbors", kind: "network", x: 185, y: 100 },
              { id: "gw", label: "Router", sub: ".1", kind: "server", x: 340, y: 100 },
              { id: "net", label: "Internet", kind: "cloud", x: 530, y: 100 },
              { id: "web", label: "Web server", sub: "203.0.113.5", kind: "rack", x: 710, y: 100 },
            ]}
            wires={[["pc", "sw"], ["sw", "gw"], ["gw", "net"], ["net", "web"]]}
            steps={[
              { at: "pc", carry: "to 203.0.113.5", title: "Not my network", body: <p>The laptop compares networks. The answer is no, so it aims for its router.</p> },
              { at: "sw", carry: "frame", title: "The switch passes it on", body: <p>A switch moves data between devices on the same network. It delivers this to the router.</p> },
              { at: "gw", carry: "packet", title: "The router picks the way out", body: <p>The router connects networks. It checks its route table and sends the packet to the internet provider.</p> },
              { at: "net", carry: "hop, hop", title: "Router to router", body: <p>Each router on the way knows only the next step. Together they make the whole path.</p> },
              { at: "web", carry: "arrived", title: "The server answers", body: <p>The reply travels back the same way: one step at a time.</p> },
            ]} />
          <TerminalGame id="E-term" title="The website won't open" prompt="you@laptop:~$"
            intro="A classmate can't open example.com. Work from near to far."
            tasks={[
              { goal: "First, look at this laptop's own IP address.", accept: ["ip addr", "ip a", "ip addr show", "ip address", "ip address show"], hint: "The command starts with ip.", why: "It has an address, so the laptop is on a network.",
                output: "2: wlan0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    inet 192.168.1.10/24 brd 192.168.1.255 scope global wlan0" },
              { goal: "Find the address of the router (the default gateway).", accept: ["ip route", "ip r", "ip route show"], hint: "Which ip command shows the routes?", why: "The line that starts with default names the router: 192.168.1.1.",
                output: "default via 192.168.1.1 dev wlan0\n192.168.1.0/24 dev wlan0 proto kernel scope link src 192.168.1.10" },
              { goal: "Send 3 test messages to the router.", accept: ["ping -c 3 192.168.1.1", "ping 192.168.1.1 -c 3", "ping -c3 192.168.1.1"], hint: "ping, with -c for the count, then the router's address.", why: "0% loss: the home network works. The problem is farther away.",
                output: "64 bytes from 192.168.1.1: icmp_seq=1 ttl=64 time=2.1 ms\n64 bytes from 192.168.1.1: icmp_seq=2 ttl=64 time=1.9 ms\n64 bytes from 192.168.1.1: icmp_seq=3 ttl=64 time=2.0 ms\n--- 192.168.1.1 ping statistics ---\n3 packets transmitted, 3 received, 0% packet loss" },
              { goal: "Check if the name example.com can be turned into an address.", accept: ["nslookup example.com", "dig example.com", "host example.com"], hint: "nslookup looks up names.", why: "The name lookup fails. This is a DNS problem, not a broken cable.",
                output: ";; connection timed out; no servers could be reached" },
            ]}
            extras={{ hostname: "laptop", whoami: "you", help: "Try: ip, ping, nslookup" }} />
        </>
      ),
    },
    {
      title: "Lab: plan an office", summary: "Split one network into four", pic: "office",
      body: (
        <>
          <p className="lead">Fill in the plan, then press <b>Check my work</b>. The tests do the network math on your answers.</p>
          <LabGame id="E-lab" title="Four teams, one block" lang="yaml" label="Network plan"
            goal={<>Split <code>192.168.10.0/24</code> into four networks of equal size, one per team. Then give the first device address and the broadcast address of the <code>labs</code> network.</>}
            starter={`# one network per team, like 192.168.10.0/24
sales: 192.168.10.0/24
labs:
staff:
guests:

# about the labs network
labs_first_device:
labs_broadcast:`}
            solution={`# one network per team, like 192.168.10.0/24
sales: 192.168.10.0/26
labs: 192.168.10.64/26
staff: 192.168.10.128/26
guests: 192.168.10.192/26

# about the labs network
labs_first_device: 192.168.10.65
labs_broadcast: 192.168.10.127`}
            helpers={`const teams = ["sales", "labs", "staff", "guests"].map((t) => doc[t]);
const filled = teams.every(Boolean);`}
            tests={[
              { name: "Every team has a network", call: "teams.filter(Boolean).length", expect: "4" },
              { name: "Devices that fit in the smallest network", call: "filled ? Math.min(...teams.map(ip.hosts)) : undefined", expect: "62" },
              { name: "How many different networks", call: "new Set(teams.filter(Boolean).map(ip.network)).size", expect: "4" },
              { name: "All inside 192.168.10.0/24", call: 'filled && teams.every((t) => ip.contains("192.168.10.0/24", ip.network(t)) && ip.contains("192.168.10.0/24", ip.broadcast(t)))', expect: "true" },
              { name: "The labs broadcast address is right", call: "!!doc.labs && doc.labs_broadcast === ip.broadcast(doc.labs)", expect: "true" },
              { call: '!!doc.labs && !!doc.labs_first_device && ip.contains(ip.network(doc.labs) + "/31", doc.labs_first_device) && doc.labs_first_device !== ip.network(doc.labs)', expect: "true", hidden: true },
            ]} />
          <Callout icon="💡"><b>Halve it twice.</b> A /24 makes two /25 networks. Each /25 makes two /26 networks, so four in all, with 64 addresses each.</Callout>
        </>
      ),
    },
    {
      title: "Practice arena", summary: "Test yourself", pic: "trophy",
      body: (
        <>
          <MatchGame id="E-match" pairs={[["Switch", "Joins devices on one network"], ["Router", "Joins different networks"], ["Default gateway", "Where data goes when the target is far away"], ["DNS", "Turns a name into an address"], ["Broadcast address", "Reaches every device on the network"]]} />
          <OrderGame id="E-order" title="Find the fault" prompt="A website won't open. Tap the checks from near to far." steps={["Do I have an IP address?", "Can I reach the router?", "Does the name turn into an address?", "Does the web server answer?"]} />
          <BlitzGame id="E-blitz" statements={[["/26 is a smaller network than /24.", true], ["10.0.1.5/24 and 10.0.2.5/24 are neighbors.", false, "the third number differs"], ["A /24 has room for 254 devices.", true], ["A switch connects your home to the internet.", false, "the router does"]]} />
          <QuizGame id="E-boss" questions={[
            { q: "192.168.5.40/24 wants to reach 192.168.6.40/24. Where does it send the data?", options: ["Straight to the other device", "To its default gateway", "To the broadcast address", "To the DNS server"], answer: 1, why: "192.168.5 and 192.168.6 are different networks." },
            { q: "Which network holds 10.0.0.130?", options: ["10.0.0.0/25", "10.0.0.64/26", "10.0.0.0/26", "10.0.0.128/25"], answer: 3, why: "It holds .128 to .255." },
            { q: "ping to the router works, but nslookup fails. What is the likely cause?", options: ["DNS", "The cable", "The printer", "The laptop has no IP address"], answer: 0 },
          ]} />
        </>
      ),
    },
  ],
  cheatsheet: [
    { title: "Slash sizes", items: [["/24", "256 addresses, 254 devices"], ["/25", "128 addresses, 126 devices"], ["/26", "64 addresses, 62 devices"], ["/27", "32 addresses, 30 devices"]] },
    { title: "Commands", codeLabel: "TERMINAL", code: "ip addr                  # my address\nip route                 # my router\nping -c 3 192.168.1.1    # can I reach it?\nnslookup example.com     # does the name work?" },
    { title: "Remember", tips: ["Same network: send directly. Different network: send to the router", "First address = network, last address = broadcast", "Troubleshoot from near to far"] },
  ],
};

import type { Unit } from "./types";
import { LabGame } from "@/components/lab/LabGame";
import { Callout, Cards, Compare, Def } from "@/components/Blocks";
import { FlowMap } from "@/components/visuals/FlowMap";
import { BlanksGame, BlitzGame, MatchGame, QuizGame } from "@/components/game/Games";
import { TerminalGame } from "@/components/game/TerminalGame";

const FILE = (n: number) => ["kind: Deployment", "metadata:", "  name: shop", "spec:", `  replicas: ${n}`];
const program = (n: number, ...hot: number[]) => ({ name: "shop.yaml", lines: FILE(n), hot });
type P = [string, string, string];
type M = "new" | "del" | "chg" | undefined;
const pods = (rows: P[], marks: M[] = []) => [{ id: "pods", name: "pods", cols: ["pod", "status", "computer"], rows, marks }];
const A: P = ["shop-a1", "Running", "node-1"], B: P = ["shop-b2", "Running", "node-2"], C: P = ["shop-c3", "Running", "node-3"], D: P = ["shop-d4", "Running", "node-2"], E: P = ["shop-e5", "Running", "node-1"], F: P = ["shop-f6", "Running", "node-3"];
const count = (want: number, have: number, ok = want === have) => ({ cols: ["wanted", "running"], rows: [[want, have]], marks: [ok ? ("new" as const) : ("err" as const)] });

/** SAMPLE UNIT: Kubernetes and DevOps. Shows a config file with changing pods, a YAML lab and a kubectl terminal. */
export const unitF: Unit = {
  letter: "F",
  slug: "kubernetes-deployments",
  title: "Pods and Deployments",
  phase: "Kubernetes",
  icon: "☸️",
  pic: "package",
  blurb: "You say how many copies you want. Kubernetes keeps it that way.",
  walk: {
    title: "An online shop loses a pod at 2 a.m.",
    labels: { program: "WHAT YOU ASK FOR", tables: "CLUSTER", result: "COMPARE" },
    steps: [
      { title: "Ask for three copies", tag: "WANT", program: program(3, 5), tables: pods([]), result: count(3, 0), body: <><p>You write what you <b>want</b> in a file: three copies of the shop. You don&apos;t say how to start them.</p></> },
      { title: "Three pods start", tag: "CREATE", tagTone: "green", program: program(3), tables: pods([A, B, C], ["new", "new", "new"]), result: count(3, 3), body: <p>Kubernetes starts three <b>pods</b> and spreads them over the computers, called <b>nodes</b>. Wanted and running match.</p> },
      { title: "One pod is gone", tag: "PROBLEM", tagTone: "red", program: program(3), tables: pods([A, B, C], [undefined, "del"]), result: count(3, 2), chip: "2 is not 3", body: <p>Someone deletes a pod by mistake. The shop still works on the other two, but the numbers no longer match.</p> },
      { title: "A new pod appears", tag: "REPAIR", tagTone: "teal", program: program(3), tables: pods([A, D, C], [undefined, "new"]), result: count(3, 3), chip: "nobody woke up", body: <p>Kubernetes keeps comparing. It sees 2, wants 3, and starts a <b>new</b> pod with a new name. It doesn&apos;t bring back the old one.</p> },
      { title: "Sale day: ask for five", tag: "SCALE", tagTone: "violet", program: program(5, 5), tables: pods([A, D, C, E, F], [undefined, undefined, undefined, "new", "new"]), result: count(5, 5), body: <p>Change one number and apply the file again. Kubernetes adds two pods and leaves the others alone.</p> },
    ],
  },
  steps: [
    {
      title: "Who does what", summary: "Pod, Deployment, Service", pic: "bricks",
      body: (
        <>
          <Def term="Pod">is the smallest thing Kubernetes runs: one or more containers that live together.</Def>
          <Cards items={[["Deployment", "Keeps the right number of pods running and handles updates."], ["Service", "One steady address in front of pods that come and go."], ["Node", "A computer in the cluster that runs pods."]]} />
          <FlowMap title="What happens after kubectl apply" width={860} height={290}
            groups={[{ label: "CONTROL PLANE", x: 180, y: 40, w: 480, h: 200, tone: "blue" }]}
            nodes={[
              { id: "you", label: "You", sub: "kubectl apply", kind: "laptop", x: 20, y: 95 },
              { id: "api", label: "API server", sub: "front door", kind: "server", x: 200, y: 95 },
              { id: "ctl", label: "Controller", sub: "compares counts", kind: "gear", x: 360, y: 95 },
              { id: "sch", label: "Scheduler", sub: "picks a node", kind: "plan", x: 520, y: 95 },
              { id: "node", label: "Node", sub: "runs the pod", kind: "rack", x: 710, y: 95 },
            ]}
            wires={[["you", "api"], ["api", "ctl"], ["ctl", "sch"], ["sch", "node"]]}
            steps={[
              { at: "you", carry: "shop.yaml", title: "You send the file", body: <p>kubectl sends your file to the cluster.</p> },
              { at: "api", carry: "saved", title: "The API server checks and saves it", body: <p>Every request goes through here. The parts below all watch the API server for changes.</p> },
              { at: "ctl", carry: "need 3 pods", title: "The controller counts", body: <p>Wanted 3, running 0. It asks for three pods.</p> },
              { at: "sch", carry: "node-1", title: "The scheduler picks a place", body: <p>It chooses a node with enough free memory and CPU for each pod.</p> },
              { at: "node", carry: "running", title: "The node starts it", body: <p>A helper on the node, the kubelet, starts the container and reports back.</p> },
            ]} />
        </>
      ),
    },
    {
      title: "Talk to the cluster", summary: "kubectl practice", pic: "computer",
      body: (
        <>
          <Callout icon="⌨️"><b>Most commands read like a sentence:</b> <code>kubectl</code> + what to do + what kind + which one. For example <code>kubectl get services</code>.</Callout>
          <TerminalGame id="F-term" title="Why is the shop down?" prompt="you@laptop:~$"
            intro="The shop shows an error page. Find out why."
            tasks={[
              { goal: "List the pods.", accept: ["kubectl get pods", "kubectl get pod", "kubectl get po", "kubectl get pods -o wide"], hint: "get shows a list. A list of what?", why: "CrashLoopBackOff means the container starts, stops, and is tried again and again.",
                output: "NAME                    READY   STATUS             RESTARTS   AGE\nshop-6f7c9d8b5-x2x7k    0/1     CrashLoopBackOff   6          8m" },
              { goal: "Read what the program inside pod shop-6f7c9d8b5-x2x7k printed.", accept: ["kubectl logs shop-6f7c9d8b5-x2x7k", "kubectl logs pod/shop-6f7c9d8b5-x2x7k"], hint: "The printed lines are called logs.", why: "The shop needs a setting called DB_HOST, and nobody gave it one.",
                output: "Starting shop...\nError: DB_HOST is not set" },
              { goal: "You added DB_HOST to shop.yaml. Send the file to the cluster.", accept: ["kubectl apply -f shop.yaml", "kubectl apply -f ./shop.yaml"], hint: "apply, with -f for the file.", why: "configured means an object that existed was changed.",
                output: "deployment.apps/shop configured" },
              { goal: "Run 3 copies of the deployment called shop, without editing the file.", accept: ["kubectl scale deployment shop --replicas=3", "kubectl scale deployment/shop --replicas=3", "kubectl scale deploy shop --replicas=3", "kubectl scale deploy/shop --replicas=3", "kubectl scale --replicas=3 deployment/shop", "kubectl scale --replicas=3 deployment shop", "kubectl scale --replicas=3 deploy/shop", "kubectl scale deployment shop --replicas 3"], hint: "scale, then the deployment, then --replicas=", why: "Change the number in the file too, or the next apply may undo this.",
                output: "deployment.apps/shop scaled" },
            ]}
            extras={{ "kubectl get nodes": "NAME     STATUS   ROLES           AGE   VERSION\nnode-1   Ready    control-plane   40d   v1.33.0\nnode-2   Ready    <none>          40d   v1.33.0", "kubectl get deployments": "NAME   READY   UP-TO-DATE   AVAILABLE   AGE\nshop   0/1     1            0           8m", help: "Try: kubectl get, kubectl logs, kubectl apply, kubectl scale" }} />
        </>
      ),
    },
    {
      title: "Lab: fix the Deployment", summary: "Edit real YAML", pic: "mechanic",
      body: (
        <>
          <p className="lead">This file has mistakes that would cause trouble in a cluster. Fix them, then press <b>Check my work</b>.</p>
          <LabGame id="F-lab" title="Ready for customers" lang="yaml"
            goal={<>Run <b>3</b> copies of <code>nginx:1.27</code>. Make the selector match the pod&apos;s label, make the port a number, and limit memory to <code>128Mi</code>.</>}
            starter={`apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: 1
  selector:
    matchLabels:
      app: store
  template:
    metadata:
      labels:
        app: shop
    spec:
      containers:
        - name: web
          image: nginx:latest
          ports:
            - containerPort: "80"`}
            solution={`apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: 3
  selector:
    matchLabels:
      app: shop
  template:
    metadata:
      labels:
        app: shop
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - containerPort: 80
          resources:
            limits:
              memory: 128Mi`}
            helpers={`const web = get("spec.template.spec.containers.0") ?? {};`}
            tests={[
              { name: "Number of copies", call: 'get("spec.replicas")', expect: "3" },
              { name: "Image with a fixed version", call: "web.image", expect: "nginx:1.27" },
              { name: "The selector finds the pod's label", call: 'get("spec.selector.matchLabels.app") === get("spec.template.metadata.labels.app") && !!get("spec.selector.matchLabels.app")', expect: "true" },
              { name: "Port, as a number without quotes", call: 'get("ports.0.containerPort", web)', expect: "80" },
              { name: "Memory limit", call: 'get("resources.limits.memory", web)', expect: "128Mi" },
              { call: '[doc.apiVersion, doc.kind, get("metadata.name"), web.name].join(" ")', expect: "apps/v1 Deployment shop web", hidden: true },
            ]} />
          <Callout icon="!"><b>Spaces matter in YAML.</b> <code>resources</code> lines up with <code>image</code> and <code>ports</code>, because all three belong to the same container.</Callout>
        </>
      ),
    },
    {
      title: "Practice arena", summary: "Test yourself", pic: "trophy",
      body: (
        <>
          <MatchGame id="F-match" pairs={[["Pod", "One or more containers that live together"], ["Deployment", "Keeps the right number of copies running"], ["Service", "A steady address for changing pods"], ["Node", "A computer in the cluster"], ["Scheduler", "Picks the computer for a new pod"]]} />
          <BlanksGame id="F-blanks" title="Finish the commands" label="TERMINAL" puzzles={[
            { goal: "Show all Services.", template: "kubectl ___ ___", answers: ["get", "services"], decoys: ["show", "list", "pods"] },
            { goal: "Send a file to the cluster.", template: "kubectl ___ ___ shop.yaml", answers: ["apply", "-f"], decoys: ["run", "-n", "logs"] },
          ]} />
          <BlitzGame id="F-blitz" statements={[["A Deployment replaces a deleted pod with a new one.", true], ["A replacement pod keeps the same name.", false, "it gets a new one"], ["nginx:latest always means the same version.", false, "it moves when a new version comes out"], ["kubectl logs shows what the program printed.", true]]} />
          <QuizGame id="F-boss" questions={[
            { q: "replicas is 4 and one node with 2 of the pods fails. What does Kubernetes do in the end?", options: ["Waits for you", "Changes replicas to 2", "Starts 2 new pods on other nodes", "Restarts the whole cluster"], answer: 2, why: "It works to get back to the number you asked for, if the other nodes have room." },
            { q: "Pods come and go. How do other programs find the shop?", options: ["Through a Service", "By the pod's name", "By the node's name", "Through kubectl logs"], answer: 0 },
            { q: "The status is CrashLoopBackOff. What do you look at first?", options: ["The scheduler", "The Service", "The number of nodes", "The pod's logs"], answer: 3, why: "They usually show why the program stopped." },
          ]} />
        </>
      ),
    },
  ],
  cheatsheet: [
    { title: "Words", items: [["Pod", "Smallest unit, holds containers"], ["Deployment", "Keeps N pods running"], ["Service", "Steady address"], ["Node", "Computer in the cluster"]] },
    { title: "Commands", codeLabel: "TERMINAL", code: "kubectl get pods\nkubectl describe pod NAME\nkubectl logs NAME\nkubectl apply -f shop.yaml\nkubectl scale deployment shop --replicas=3" },
    { title: "Problem to first check", items: [["CrashLoopBackOff", "kubectl logs NAME"], ["ImagePullBackOff", "Image name and version"], ["Pending", "kubectl describe pod NAME"]] },
    { title: "Watch out", tips: ["Selector and pod labels must match", "Use a fixed image version, not latest", "Numbers such as ports have no quotes"] },
  ],
};

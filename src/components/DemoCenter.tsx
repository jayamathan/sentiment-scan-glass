import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Circle, Radio, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Persona = "merchandising" | "quality";

const tourStops = [
  {
    title: "Portfolio overview",
    description: "Switch sample collections and scan the sentiment summary.",
    path: "/",
    action: "Open Dashboard",
  },
  {
    title: "Customer voice",
    description: "Review generated themes, sentiment patterns, and review examples.",
    path: "/sentiment",
    action: "Open Sentiment Analysis",
  },
  {
    title: "Product decisions",
    description: "Compare sample products and inspect category attributes.",
    path: "/insights",
    action: "Open Product Insights",
  },
  {
    title: "Shareable output",
    description: "Create a demo report and download sample data as CSV or JSON.",
    path: "/reports",
    action: "Open Reports",
  },
];

const simulatedEvents = [
  { channel: "Shopify sample", event: "Review received for a linen shirt", time: "2 min ago" },
  { channel: "Amazon sample", event: "Rating updated for a casual jacket", time: "9 min ago" },
  { channel: "Shopify sample", event: "Fit keyword added to a sample review", time: "18 min ago" },
];

const DemoCenter = () => {
  const navigate = useNavigate();
  const [persona, setPersona] = useState<Persona>("merchandising");
  const [guideVisible, setGuideVisible] = useState(true);
  const [tourOpen, setTourOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);

  const focus = persona === "merchandising"
    ? "Focus: product performance, category comparisons, and assortment decisions."
    : "Focus: recurring customer concerns, review themes, and quality follow-up.";

  return (
    <>
      {guideVisible ? (
        <section className="mb-5 rounded-xl border border-primary/20 bg-gradient-to-r from-primary/5 via-background to-background p-4 shadow-sm" aria-label="Evaluator demo guide">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold">Evaluator demo guide</h2>
                  <Badge variant="outline">Simulated data</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{focus}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium text-muted-foreground">View as</span>
              <Button
                type="button"
                size="sm"
                variant={persona === "merchandising" ? "default" : "outline"}
                aria-pressed={persona === "merchandising"}
                onClick={() => setPersona("merchandising")}
              >
                Merchandising Director
              </Button>
              <Button
                type="button"
                size="sm"
                variant={persona === "quality" ? "default" : "outline"}
                aria-pressed={persona === "quality"}
                onClick={() => setPersona("quality")}
              >
                CX &amp; Quality Lead
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setTourOpen(true)}>
                60-second tour
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setActivityOpen(true)}>
                <Radio className="mr-2 h-4 w-4" aria-hidden="true" />
                Simulated activity
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label="Hide evaluator guide"
                onClick={() => setGuideVisible(false)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </section>
      ) : (
        <div className="mb-4 flex justify-end">
          <Button type="button" size="sm" variant="outline" onClick={() => setGuideVisible(true)}>
            <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
            Show evaluator guide
          </Button>
        </div>
      )}

      <Dialog open={tourOpen} onOpenChange={setTourOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>60-second evaluator tour</DialogTitle>
            <DialogDescription>
              A quick path through the prototype. All records and analysis shown here are simulated.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {tourStops.map((stop, index) => (
              <div key={stop.path} className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-medium">{stop.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{stop.description}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  onClick={() => {
                    setTourOpen(false);
                    navigate(stop.path);
                  }}
                >
                  {stop.action}
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setTourOpen(false)}>Close tour</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={activityOpen} onOpenChange={setActivityOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Simulated commerce activity</DialogTitle>
            <DialogDescription>
              Example event feed for the evaluator demo. No Shopify or Amazon account is connected.
            </DialogDescription>
          </DialogHeader>
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-muted/60 p-3 text-sm">
            <Circle className="h-2.5 w-2.5 fill-amber-500 text-amber-500" aria-hidden="true" />
            <span className="font-medium">Demo feed only</span>
            <span className="text-muted-foreground">· no live sync</span>
          </div>
          <div className="divide-y rounded-lg border">
            {simulatedEvents.map((event) => (
              <div key={`${event.channel}-${event.event}`} className="flex items-start justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-medium">{event.event}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{event.channel} · illustrative event</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{event.time}</span>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button type="button" onClick={() => setActivityOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DemoCenter;
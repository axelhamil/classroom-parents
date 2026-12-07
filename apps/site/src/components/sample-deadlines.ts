import type { SampleDeadline } from "./product-sample";
import type { SiteCopy } from "./site-copy";

export function sampleDeadlines({ landing, chrome, timeLabel }: SiteCopy): SampleDeadline[] {
  const { sample } = landing;
  const { sampleCategories } = chrome;
  const inDays = (count: number) => chrome.inDays.replace("{{count}}", String(count));

  return [
    {
      id: "fractions",
      title: sample.fractions,
      daysAhead: 1,
      time: timeLabel("08:30"),
      category: "assessment",
      categoryLabel: sampleCategories.assessment,
      childLabel: sample.lea,
      hue: 5,
      countdown: null,
    },
    {
      id: "swimming",
      title: sample.swimming,
      daysAhead: 3,
      time: timeLabel("13:45"),
      category: "swimming",
      categoryLabel: sampleCategories.swimming,
      childLabel: sample.malo,
      hue: 2,
      countdown: inDays(3),
    },
    {
      id: "museum",
      title: sample.museum,
      daysAhead: 5,
      time: timeLabel("08:30"),
      category: "documentDue",
      categoryLabel: sampleCategories.documentDue,
      childLabel: sample.lea,
      hue: 5,
      countdown: inDays(5),
    },
  ];
}

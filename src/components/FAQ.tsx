import { Plus } from "lucide-react";
import type { Site } from "@/lib/site";

export default function FAQ({ faq }: Pick<Site, "faq">) {
  return (
    <div className="faq-list">
      {faq.map((q) => (
        <details key={q.title}>
          <summary>
            {q.title}
            <Plus size={18} aria-hidden="true" />
          </summary>
          <p>{q.text}</p>
        </details>
      ))}
    </div>
  );
}

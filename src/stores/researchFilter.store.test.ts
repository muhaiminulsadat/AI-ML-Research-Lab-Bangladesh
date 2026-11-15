import { beforeEach, describe, expect, it } from "vitest";
import { useResearchFilterStore } from "./researchFilter.store";

describe("researchFilter.store", () => {
  beforeEach(() => useResearchFilterStore.getState().reset());

  it("starts with no filters", () => {
    const { search, status, topic } = useResearchFilterStore.getState();
    expect({ search, status, topic }).toEqual({ search: "", status: "all", topic: null });
  });

  it("sets search and status", () => {
    useResearchFilterStore.getState().setSearch("llm");
    useResearchFilterStore.getState().setStatus("ongoing");
    expect(useResearchFilterStore.getState().search).toBe("llm");
    expect(useResearchFilterStore.getState().status).toBe("ongoing");
  });

  it("toggles a topic on, switches it, and toggles it off", () => {
    const { toggleTopic } = useResearchFilterStore.getState();
    toggleTopic("IoT");
    expect(useResearchFilterStore.getState().topic).toBe("IoT");
    toggleTopic("NLP");
    expect(useResearchFilterStore.getState().topic).toBe("NLP");
    toggleTopic("NLP");
    expect(useResearchFilterStore.getState().topic).toBeNull();
  });

  it("toggles expanded abstracts independently", () => {
    useResearchFilterStore.setState({ expanded: [] });
    const { toggleExpanded } = useResearchFilterStore.getState();
    toggleExpanded("a");
    toggleExpanded("b");
    expect(useResearchFilterStore.getState().expanded).toEqual(["a", "b"]);
    toggleExpanded("a");
    expect(useResearchFilterStore.getState().expanded).toEqual(["b"]);
  });

  it("resets all filters", () => {
    const state = useResearchFilterStore.getState();
    state.setSearch("x");
    state.setStatus("published");
    state.toggleTopic("IoT");
    state.reset();
    const { search, status, topic } = useResearchFilterStore.getState();
    expect({ search, status, topic }).toEqual({ search: "", status: "all", topic: null });
  });
});

import { CostComparator } from "@/components/blocks/CostComparator";
import type { SegmentSection } from "@/content/segments";
import { ArticlePrices } from "./ArticlePrices";
import { BankGuarantees } from "./BankGuarantees";
import { BordereauCheck } from "./BordereauCheck";
import { CatalogueMatch } from "./CatalogueMatch";
import { CpsViewer } from "./CpsViewer";
import { DocumentVault } from "./DocumentVault";
import { EliminatingDocs } from "./EliminatingDocs";
import { MemoEditor } from "./MemoEditor";
import { PlanningGantt } from "./PlanningGantt";
import { PriceContext } from "./PriceContext";
import { ScoringGrid } from "./ScoringGrid";
import { TeamMatrix } from "./TeamMatrix";
import { TenderCalendar } from "./TenderCalendar";
import { WeeklyFunnel } from "./WeeklyFunnel";

/** One signature section of a segment page, picked by its key. */
export function SegmentSectionView({ section, index }: { section: SegmentSection; index: string }) {
  switch (section.key) {
    case "grille":
      return <ScoringGrid index={index} section={section} />;
    case "profils":
      return <TeamMatrix index={index} section={section} />;
    case "planning":
      return <PlanningGantt index={index} section={section} />;
    case "memoire":
      return <MemoEditor index={index} section={section} />;
    case "entonnoir":
      return <WeeklyFunnel index={index} section={section} />;
    case "prix-contexte":
      return <PriceContext index={index} section={section} />;
    case "coffre-fort":
      return <DocumentVault index={index} section={section} />;
    case "comparateur":
      return <CostComparator heading={{ index, ...section.heading }} />;
    case "bordereau":
      return <BordereauCheck index={index} section={section} />;
    case "catalogue":
      return <CatalogueMatch index={index} section={section} />;
    case "prix-articles":
      return <ArticlePrices index={index} section={section} />;
    case "pieces":
      return <EliminatingDocs index={index} section={section} />;
    case "calendrier":
      return <TenderCalendar index={index} section={section} />;
    case "cautions":
      return <BankGuarantees index={index} section={section} />;
    case "cps":
      return <CpsViewer index={index} section={section} />;
  }
}

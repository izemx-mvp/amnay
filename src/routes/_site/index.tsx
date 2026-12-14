import { createFileRoute } from "@tanstack/react-router";
import { AgentsPipeline } from "@/components/blocks/AgentsPipeline";
import { CostComparator } from "@/components/blocks/CostComparator";
import { CtaBand } from "@/components/blocks/CtaBand";
import { FaqAccordion } from "@/components/blocks/FaqAccordion";
import { FoundersPass } from "@/components/blocks/FoundersPass";
import { PricingSummary } from "@/components/blocks/PricingTable";
import { ProofsBento } from "@/components/blocks/ProofsBento";
import { StepsStory } from "@/components/blocks/StepsStory";
import { GuideStop } from "@/components/layout/GuideBot";
import { AgentAtWork } from "@/components/sections/AgentAtWork";
import { Hero } from "@/components/sections/Hero";
import { Problem } from "@/components/sections/Problem";
import { SegmentTiles } from "@/components/sections/SegmentTiles";
import { sceneImages } from "@/config/images";
import { foundersPassCopy } from "@/content/blocks";
import { pickFaq } from "@/content/faq";
import {
  afterContrast,
  agentsTeaser,
  comparatorSection,
  faqTeaser,
  finalCta,
  foundersTeaser,
  hero,
  homeAudiences,
  homeMeta,
  pricingSummary,
  proofsSection,
  segmentTiles,
  stepsTeaser,
} from "@/content/home";
import { categories } from "@/content/product";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [{ title: homeMeta.title }],
  }),
  component: Home,
});

function Home() {
  return (
    <>
      <Hero hero={hero} marquee={categories} stats backdrop />
      <GuideStop id="probleme">
        <Problem />
      </GuideStop>
      <GuideStop id="etapes">
        <StepsStory
          heading={stepsTeaser}
          variant="teaser"
          link={stepsTeaser.link}
          intro={<AgentAtWork {...afterContrast} />}
        />
      </GuideStop>
      <GuideStop id="preuves">
        <ProofsBento heading={proofsSection} />
      </GuideStop>
      <GuideStop id="agents">
        <AgentsPipeline heading={agentsTeaser} link={agentsTeaser.link} />
      </GuideStop>
      <GuideStop id="segments">
        <SegmentTiles
          heading={segmentTiles}
          audiences={homeAudiences}
          closing={segmentTiles.closing}
        />
      </GuideStop>
      <GuideStop id="calcul">
        <CostComparator heading={comparatorSection} />
      </GuideStop>
      <GuideStop id="tarifs">
        <PricingSummary heading={pricingSummary} link={pricingSummary.link} labels={pricingSummary} />
      </GuideStop>
      <GuideStop id="fondateurs">
        <FoundersPass
          heading={foundersTeaser}
          cta={{ label: foundersPassCopy.more, href: foundersTeaser.link.href }}
          scene={sceneImages.fondateurs}
        />
      </GuideStop>
      <GuideStop id="faq">
        <FaqAccordion heading={faqTeaser} items={pickFaq(faqTeaser.ids)} link={faqTeaser.link} />
      </GuideStop>
      <GuideStop id="cta">
        <CtaBand title={finalCta.title} highlight={finalCta.highlight} surface="home_final" />
      </GuideStop>
    </>
  );
}

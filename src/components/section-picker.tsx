"use client";

import { chakra, Grid, Text } from "@chakra-ui/react";
import { formatPrice, GRADE_COLOR, type SectionStatus } from "@/lib/schedule";

export function SectionPicker({
  sections,
  selectedNo,
  onSelect,
}: {
  sections: SectionStatus[];
  selectedNo: number | null;
  onSelect: (sectionNo: number) => void;
}) {
  return (
    <Grid templateColumns={{ base: "repeat(4, 1fr)", sm: "repeat(5, 1fr)" }} gap="2">
      {sections.map((section) => {
        const left = section.totalCount - section.soldCount;
        return (
          <chakra.button
            key={section.sectionNo}
            type="button"
            onClick={() => onSelect(section.sectionNo)}
            aria-pressed={section.sectionNo === selectedNo}
            aria-label={`${section.sectionNo}구역 ${section.grade}석 ${formatPrice(section.price)} 잔여 ${left}석`}
            colorPalette={GRADE_COLOR[section.grade]}
            rounded="md"
            py="2"
            bg={left === 0 ? "bg.muted" : "colorPalette.subtle"}
            color={left === 0 ? "fg.muted" : "colorPalette.fg"}
            _hover={{ bg: "colorPalette.muted" }}
            _pressed={{ bg: "colorPalette.solid", color: "colorPalette.contrast", _hover: { bg: "colorPalette.solid" } }}
          >
            <Text textStyle="sm" fontWeight="semibold">
              {section.sectionNo}구역
            </Text>
            <Text textStyle="xs" fontVariantNumeric="tabular-nums">
              {left === 0 ? "매진" : `${section.grade} · ${left}석`}
            </Text>
          </chakra.button>
        );
      })}
    </Grid>
  );
}

# Genealogy and evidence models

- Date: 2026-12-18
- Related: [Research and review](../adrs/0001-research-and-review.md)

## Question

What should survive when a researcher discovers that two records concern different people?

## Findings

| Model | Useful distinction |
| --- | --- |
| [GENTECH GDM 1.1, sections 5.4 and 6.3–6.4](https://thefamilypack.sourceforge.io/dev/man/db/ov/gentech-datamodel-v11.pdf) | Assertions can come from source fragments or other assertions. An identity judgment can itself support later conclusions. |
| STEMMA [Source](https://parallaxview.co/stemma/home/document-structure/source/content) and [Matrix](https://parallaxview.co/stemma/home/document-structure/matrix/content) | Reading a document once and comparing it with other documents are separate activities. One extraction can serve multiple investigations. |
| [GEDCOM X, sections 3.7 and 4](https://github.com/FamilySearch/gedcomx/blob/master/specifications/conceptual-model-specification.md) | An extracted person represents a single source. Evidence references connect subjects of the same type. More complex reasoning needs additional representation. |

## Synthetic case

A baptism names Marie Landry and her father Pierre. A census lists Mary Landry, age twelve. Linking the entries lets a researcher propose Pierre as the father of the census subject. If the link fails, the baptism still names Pierre and the census still reports an age. The parentage inference depends on the rejected link.

## Recommendation

Explore reversible links between people as recorded and people in the accepted tree. Preserve the observations and the rationale for rejecting a match. Follow dependencies to flag affected conclusions, including those with another independent line of support.

Use a comparison matrix to display observations across sources. Keep source fragments reusable when a discovery raises another question. The hybrid model and its persistence design remain open.

## Open questions

- How should a rejected match differ from positive evidence that two people are distinct?
- Can we reverse a mistaken merge after both identities have received new information?
- Which details can survive GEDCOM exchange, and which require a full research backup?

# Spec Delta

## Purpose

Makes the hero image of the home page the uncropped VTherm Dashboard overview capture of the page language, as the owner chose for Open Question 1 of `home-first-viewport`.

## MODIFIED Requirements

### Requirement: Product image in the first viewport on desktop
At 1280x800 the home page SHALL show one real image of the VTherm product in the hero, with at least 50% of its height inside the first viewport. The image is the uncropped VTherm Dashboard overview capture (`assets/screenshots/<lng>/dashboard.png` of `bontiv/vtherm_dashboard`), chosen by the owner for Open Question 1.

#### Scenario: Image visible on desktop
- **WHEN** the page `/<lng>/` is loaded at a 1280x800 viewport and not scrolled
- **THEN** the hero image has its top edge above y=800
- **AND** at least 50% of the image height is above y=800
- **AND** the image is a capture of the real product, not an illustration or a mock

#### Scenario: Image is legible
- **WHEN** the hero image is displayed at 1280x800 and at 390x844
- **THEN** the file is the full 1440x900 capture, not a crop
- **AND** it is drawn at the full width of its grid column, with no fixed maximum width
- **AND** the page has no horizontal scroll
- **AND** a visitor can tell the overview cards apart (central mode, thermostats, central boiler, requested power); reading their small text is not required, because the image shows the whole interface and is not a 1:1 crop

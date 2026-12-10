# Diyarpooy — Use case diagram

Revision: 0.3 | Status: draft for owner review | Target: v1.0 MVP | TDP-001

![Use case diagram: guest, registered traveler, administrator, map provider and recovery channel](diagrams/use-cases.svg)

[Editable Graphviz source](diagrams/use-cases.dot) · [Use case specifications](use-case-specifications.md)

Rectangles represent actors (UML-style textual actor notation); ellipses represent use cases. Solid lines indicate participation, not execution order or permission inheritance. Dashed UC-15 is optional. User shares public access behaviors with Guest; Admin has curator permissions only unless separately acting as an ordinary traveler. External providers are supporting actors, not roles. This is a use-case model, not an architecture or sequence diagram.

The full diagram covers UC-01–15. PR-12 (public sharing/collections) and sample itineraries are deferred and are not represented. Generate the SVG using `dot -Tsvg diagrams/use-cases.dot -o diagrams/use-cases.svg`.

UC-12 guest participation is restricted to public UI states and privacy notice; account deletion requires authenticated owner verification. UC-05 registration and recovery are public entry flows; logout requires an authenticated user.

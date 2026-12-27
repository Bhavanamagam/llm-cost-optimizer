# Metrics

People use a cost tool a few times a year, when a bill hurts or a new feature is planned. Daily active users would be the wrong target. The goal of this tool is to find teams with large, inefficient bills, so the metrics follow that.

## North Star: qualified calls booked per month

A qualified call is a booked call with someone whose report shows savings above $1,000 a month. It is the point where a visitor becomes a possible Meterline customer, and it is the last step we control before sales takes over. It rewards finding the right people, not just attracting many.

## Three input metrics that drive it

1. **Report completion rate:** completed reports divided by visitors. It shows whether the page and the plain-English box work. Target: 40%.
2. **High-saver share:** reports with savings over $1,000 a month divided by all reports. It shows whether the traffic comes from the right audience. Target: 8%.
3. **Call conversion:** calls booked divided by high-saver reports. It shows whether the offer and the moment of asking are good. Target: 20%.

North Star = visitors x completion x high-saver share x call conversion. If it falls, one of the four numbers explains why.

## What I would instrument first

Page events with the traffic source, nothing more at first: `visit`, `intake_used`, `intake_failed` (the AI failed and the form took over), `report_created`, `share_link_created`, `email_submitted`, `call_clicked`. Each report would also store its savings band and which traffic source brought it. `intake_failed` matters because the AI is the part most likely to break.

## What number would make me change direction

- **High-saver share under 3% after 1,000 reports.** The audience has small bills. I would stop broad launches and target teams that already spend a lot, or lower the savings bar for the call offer.
- **Report completion under 20%.** The form is too hard. I would improve the plain-English box and the defaults before any more promotion.
- **More than 25% of intake attempts failing.** The AI step is hurting more than it helps. I would change the prompt or the model, or make the form the first choice.
- **Many reports but almost no emails.** The offer after the results is weak, and I would test a different ask.

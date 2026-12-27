# Customer conversations

I had real conversations with 2 people who pay for LLM APIs, one whose company pays and one who pays from his own money. I am submitting those 2, not 3, because I could not confirm a third paying person in time.

## 1. Initials: V.C.

- **Role and company stage:** Flutter developer at a software company. He works on AI API integrations (Python, OpenAI SDK, FastAPI).
- **How they pay for LLM APIs:** his company pays. His own words, when I asked: yes, the company pays for the AI APIs.
- **Approximate monthly LLM spend:** not shared. He said his usage is mostly development and testing, so he has no fixed monthly bill to share.
- **How we talked:** LinkedIn text chat, 25 Dec.

**Direct quotes**
1. "One thing I've noticed is that API costs can increase if you're making too many unnecessary requests or sending large amounts of conversation history every time. That's why monitoring usage is important."
2. "Honestly, yes, there is some risk. A cheaper model might not give the same quality of answers as an expensive one. But I don't think we should assume it's worse without testing. I'd compare both models on the same tasks first."
3. "For me, trust comes from transparency. I'd want it to use official API pricing, actual usage data and proper comparisons. It should also explain how it calculates savings instead of just showing attractive numbers."
4. "One thing I've realised is that choosing an AI model isn't just about choosing the most powerful or cheapest option. It's about finding the right balance between cost, response quality and speed."

**The most surprising thing they said:** When I asked him this, he said that API costs can go up when an app makes too many unnecessary requests or sends a large conversation history every time, which is why monitoring usage matters. He also does not trust attractive savings numbers on their own.

**What it changed in my product:** He gave me three things to check my tool against: show how the savings are calculated, use official prices, and test a cheaper model on the same tasks before switching. The results page already splits the saving by lever in “Where the savings come from”, the intro says that no AI is used in the calculation, and every price is listed with its official page in PRICING_SOURCES.md. His third point matches the warning I show when a saving is above 90%, which tells people to test on their own prompts first. So this conversation confirmed choices I had made rather than adding a new feature, and it is why I kept the plain-math explanation visible on the page.
## 2. Initials: B.T.N.

- **Role and company stage:** Student and freelancer (freelance work). Learning stage, building projects.
- **How they pay for LLM APIs:** his own money. In his words: "I have to manage my own expenses."
- **Approximate monthly LLM spend:** ₹1,000 to ₹5,000 per month, which I asked him about directly and he confirmed was spent on AI APIs once he had a project. (His first message said he mainly uses free AI tools and learning platforms. While he was only learning, he used free AI tools.)
- **How we talked:** LinkedIn text chat, 25 Dec

**Direct quotes**
1. "Yes, sometimes I worry about the cost because I'm a student and I have to manage my own expenses."
2. "Yes, I would trust the numbers if they came from official pricing pages, reliable sources, and included direct links."
3. "I just want to see how much money I can save and which AI API is cheaper like Groq API, OpenRouter."
4. "Firstly, as a student, when you are developing a project, try free AI APIs like Groq, Gemini, and others,Don't spend money initially."

**The most surprising thing they said:** He pays ₹1,000 to ₹5,000 a month for AI APIs, yet his first advice to other students is not to spend money at the start and to use free APIs like Groq and Gemini first. He also said he has not had any unexpected API bills, because he mostly uses free versions.

**What it changed in my product:**  Because of what he asked for, I decided the results should show a clear cost comparison between AI models, an estimated monthly saving, cheaper or free alternatives such as Groq and OpenRouter, and direct links to official pricing pages so the numbers can be trusted. Already on the page: the monthly and yearly savings, a split of the saving by lever, a comparison of what the person pays today against what they could pay, a separate box for the cheapest option across all providers, and a note that prices are official list prices from PRICING_SOURCES.md. Not built yet: clickable links to each official pricing page on the results page itself, and suggestions of free alternatives such as Groq and OpenRouter (Groq’s public page showed no per-token price, so it is not in my price table).

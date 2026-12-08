// FAQ page (/faq): every question, grouped by topic.
//
// A heading is a list of lines. A line is a list of pieces: a plain string,
// or { accent: "..." } for the words shown in gold.
//
// NOTE: the topics, the questions and the very first answer come from the
// design. Every other answer is draft copy, written to fit the rest of the
// site. Please check all of them before going live, and these above all:
//   - fees and timelines
//   - "Is there a government fee to file the IEPF-5 form?"
//   - "Which countries do you currently serve?"
//   - "Is Claim360 a SEBI-registered entity?" (the answer here is a guess at
//     the firm's position and must be replaced with the real one)

// The top of the page.
//
// text:   the line under the heading. {answers} and {topics} are counted from
//         FAQ_TOPICS below, so the numbers are always right.
// talk:   the end of that line, a link
// search: the words inside the empty search box
// empty:  shown when a search finds nothing; `reset` is the button under it
export const FAQ_PAGE_HERO = {
  tag: "Help Center",
  lines: [["Frequently Asked", { accent: "Questions" }]],
  text: "{answers} answers across {topics} topics. Can’t find yours?",
  talk: { label: "Talk to our team.", href: "/contact" },
  search: "Search questions...",
  empty: "No questions match your search.",
  reset: "Show all questions",
};

// The left column: the heading over the list of topics, and the card under it.
//
// NOTE: the portrait is the one from the home page's FAQ block, which was cut
// out of a design screenshot and is a little soft. Replace it with the
// original file (it is shown square, about 300 x 300).
export const FAQ_PAGE_ASIDE = {
  topics: "Topics",
  contact: {
    image: "/images/home/faq-contact.jpg",
    alt: "A member of the Claim 360 team",
    text: "Still have questions? Our experts are happy to help.",
    cta: { label: "Free Consultation", href: "/contact" },
  },
};

// The topics, in the order of the page. A topic with a new `id` and `title`
// gets its own line in the list on the left by itself.
//
// id:    also the address of the topic on the page: /faq#<id>
// faqs:  its questions. Every `id` must be different from all the others on
//        the page.
export const FAQ_TOPICS = [
  {
    id: "iepf-claims",
    title: "IEPF Claims",
    faqs: [
      {
        id: "what-is-iepf",
        question: "What is IEPF and why are shares transferred there?",
        answer:
          "The Investor Education and Protection Fund (IEPF) is managed by the Ministry of Corporate Affairs. Companies must transfer unclaimed shares and dividends after 7 years, often due to investors losing track or passing away.",
      },
      {
        id: "iepf-how-long",
        question: "How long does an IEPF claim take?",
        answer:
          "A complete, well-documented claim usually takes four to six months from filing to credit. Most of that time is the company verifying the claim and the IEPF Authority approving it. Inherited holdings, lost certificates and name differences take longer, because they have to be settled with the company first.",
      },
      {
        id: "iepf-without-certificates",
        question: "Can I recover shares without the original share certificates?",
        answer:
          "Yes. Ownership is recorded in the company’s register, not only on the paper. If the certificates are lost or damaged, the registrar accepts an affidavit and an indemnity bond in their place, with a police complaint and a newspaper notice for larger holdings. We prepare these as part of the claim.",
      },
      {
        id: "iepf-documents",
        question: "What documents are needed to file an IEPF claim?",
        answer:
          "Your PAN and Aadhaar, a cancelled cheque, the client master list of your demat account, the entitlement letter from the company, an indemnity bond and an advance receipt, along with the share certificates if you have them. For a holder who has died, the death certificate and the succession papers are needed as well.",
      },
      {
        id: "iepf-government-fee",
        question: "Is there a government fee to file the IEPF-5 form?",
        answer:
          "No. Form IEPF-5 is filed online on the Ministry of Corporate Affairs website without a filing fee. The costs you will meet are small ones: stamp paper for the indemnity bond, notarisation, and postage for sending the papers to the company.",
      },
      {
        id: "iepf-legal-heirs",
        question: "Can the legal heirs of a deceased investor file an IEPF claim?",
        answer:
          "Yes. The heirs first show their right to the shares with a succession certificate, a probated will or a legal heir certificate, and the company confirms it in an entitlement letter. The claim is then filed in the heirs’ own names and the shares are credited to their demat account.",
      },
    ],
  },
  {
    id: "nri-services",
    title: "NRI Services",
    faqs: [
      {
        id: "nri-without-visiting",
        question: "Can NRIs recover Indian investments without visiting India?",
        answer:
          "Yes. The whole process can be handled remotely. Documents are signed and attested where you live, and we deal with the companies, registrars and authorities in India on your behalf.",
      },
      {
        id: "nri-oci-pio",
        question: "What services do you offer for OCI and PIO cardholders?",
        answer:
          "The same as for resident investors: tracing old holdings, IEPF claims, transmission of inherited shares, dematerialisation and updating KYC with registrars. We also guide you on the documents that replace Indian ones, such as an overseas address proof and a passport copy attested abroad.",
      },
      {
        id: "nri-countries",
        question: "Which countries do you currently serve?",
        answer:
          "We work with investors of Indian origin wherever they live. Most of our overseas clients are in the United States, the United Kingdom, Canada, the UAE, Singapore and Australia. If documents can be notarised or attested at an Indian consulate where you are, we can handle your case.",
      },
      {
        id: "nri-power-of-attorney",
        question: "How does the Power of Attorney process work for NRIs?",
        answer:
          "You sign a specific power of attorney, limited to the recovery of your investments, and have it attested at the Indian embassy or consulate or apostilled locally. Once it reaches India it is stamped, and the person you named can then sign and submit papers for you. It gives no right to sell your shares or receive your money.",
      },
      {
        id: "nri-demat-account",
        question: "Can NRIs open a Demat account to receive recovered shares?",
        answer:
          "Yes. NRIs can open a demat account linked to an NRO or NRE bank account, and most banks and brokers open one without a visit to India. Recovered shares held on a non-repatriable basis are usually credited to an NRO-linked account. We help you choose and open the right one before the claim is filed.",
      },
    ],
  },
  {
    id: "share-transfer-transmission",
    title: "Share Transfer & Transmission",
    faqs: [
      {
        id: "transfer-vs-transmission",
        question: "What is the difference between share transfer and transmission?",
        answer:
          "A transfer is the holder choosing to pass shares to someone else, by sale or gift. Transmission happens on the holder’s death, when the shares pass to a nominee or the legal heirs. Each has its own forms and supporting documents.",
      },
      {
        id: "physical-to-demat",
        question: "How do I convert physical share certificates to Demat form?",
        answer:
          "Open a demat account in exactly the names on the certificates, bring the KYC on the folio up to date, and hand the certificates with a demat request form to your depository participant. The registrar verifies them and the shares are credited to your account, usually within two to three weeks.",
      },
      {
        id: "misspelt-name",
        question: "My name is misspelt on old share certificates. Can it still be transferred?",
        answer:
          "Yes. A difference in spelling or initials is one of the most common problems and has a standard remedy: an affidavit stating that both names belong to the same person, supported by your identity documents and, in some cases, a gazette notice. The registrar corrects the folio and the shares can then be dematerialised.",
      },
      {
        id: "deceased-no-will",
        question: "Can I transfer shares if the shareholder is deceased and left no will?",
        answer:
          "Yes. Without a will the shares pass to the legal heirs under the succession law that applies to the family. The heirs obtain a succession certificate or a legal heir certificate, and for smaller holdings a simpler set of documents is accepted. The other heirs can give a no-objection in favour of one of them.",
      },
    ],
  },
  {
    id: "our-process",
    title: "Our Process",
    faqs: [
      {
        id: "end-to-end-process",
        question: "What is the end-to-end process with Claim360?",
        answer:
          "We start with a free review of what is held in your name. We then trace the full holding, settle the KYC and entitlement with each company, prepare and file the claim, and follow it with the company and the authority until the shares and dividends are credited to your own accounts.",
      },
      {
        id: "previously-rejected",
        question: "Can you handle cases that were previously rejected?",
        answer:
          "Yes. Most rejections come from mismatched names, missing documents or an incomplete verification report, not from any doubt about ownership. We review the rejection, correct what caused it and file the claim again.",
      },
      {
        id: "track-progress",
        question: "How do I track the progress of my case?",
        answer:
          "You have one case manager from start to finish, and you hear from us at every milestone: documents received, claim filed, company verification and final credit. You can also ask for a status update at any time.",
      },
      {
        id: "legal-forms",
        question: "Do I need to sign any legal forms?",
        answer:
          "Yes, a few. The claim form, the indemnity bond, the advance receipt and some affidavits must be signed by you, and some need to be notarised. We prepare every document, mark where to sign and explain what each one says before you sign it.",
      },
    ],
  },
  {
    id: "fees-payment",
    title: "Fees & Payment",
    faqs: [
      {
        id: "fees",
        question: "What are your fees?",
        answer:
          "The first consultation is free. After that the fee depends on the size and complexity of the claim and is agreed with you in writing before any work starts.",
      },
      {
        id: "hidden-charges",
        question: "Are there any hidden charges?",
        answer:
          "No. The agreement lists our fee and the out-of-pocket costs you can expect, such as stamp paper, notarisation and courier charges. Nothing is added later without your approval.",
      },
      {
        id: "when-to-pay",
        question: "When do I pay the fee?",
        answer:
          "You pay no fees until we have successfully helped you. Our fee becomes due once the shares or dividends have been credited to your account, on the terms set out in the agreement.",
      },
      {
        id: "unsuccessful-claim",
        question: "What if my claim is unsuccessful?",
        answer:
          "If nothing is recovered, no success fee is charged. Where a claim is returned for correction rather than refused, we fix the cause and file it again at no extra fee.",
      },
    ],
  },
  {
    id: "general-questions",
    title: "General Questions",
    faqs: [
      {
        id: "do-i-have-unclaimed",
        question: "How do I know if I have unclaimed investments?",
        answer:
          "Old share certificates, dividend counterfoils, letters from companies or a relative who used to invest are the usual signs. You can search the IEPF website by name, or share whatever details you have and we will run a free search across company and IEPF records.",
      },
      {
        id: "confidentiality",
        question: "Are my documents and data kept confidential?",
        answer:
          "Yes. Your documents are used only for your claim and are shared only with the company, its registrar and the authorities that must see them. Originals are returned to you once the claim is complete.",
      },
      {
        id: "dividend-recovery",
        question: "Do you assist with dividend recovery as well as shares?",
        answer:
          "Yes. Unpaid dividends are claimed along with the shares: from the company if they are less than seven years old, and from the IEPF if they are older. Bonus shares and other benefits that built up in the meantime are recovered too.",
      },
      {
        id: "sebi-registered",
        question: "Is Claim360 a SEBI-registered entity?",
        answer:
          "No. SEBI registers those who trade in, hold or advise on securities, and Claim360 does none of these. We are a consultancy that prepares and follows up recovery claims with companies, registrars and the IEPF Authority. Your shares and money are always credited directly to your own demat and bank accounts.",
      },
      {
        id: "get-started",
        question: "How do I get started?",
        answer:
          "Book a free consultation and tell us what you know: a name, a company, a folio number or an old certificate is enough. We will check what can be recovered and explain the steps, the time and the fee before you decide anything.",
      },
    ],
  },
];

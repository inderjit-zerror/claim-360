// The words of every article, by the article's id (see BLOG_POSTS in blog.js).
//
// intro:    the paragraphs before the first heading
// sections: the rest of the article. Each section has a `title` (it becomes a
//           heading, and a line in the "Table of content" beside the article)
//           and its `blocks`, top to bottom. A block is one of:
//
//             "Some words."                      a paragraph
//             { sub: "Step 1: ..." }             a smaller heading
//             { list: [ ... ] }                  bullet points
//             { steps: [ ... ] }                 numbered points
//             { note: "Some words." }            the note box
//
//           A bullet or numbered point is either plain words, or
//           { lead: "In bold:", text: "the rest" }.
//
// NOTE: all of this is draft copy, written so the article pages have
// something real to show. It follows the IEPF and SEBI rules in outline, but
// the figures, form names and timelines must be checked by the Claim360 team
// before the site goes live.

export const BLOG_ARTICLES = {
  "share-transfer-process-guide": {
    intro: [
      "Moving shares from one name to another sounds like a small piece of paperwork. In practice it is one of the most common reasons investors get stuck: a signature that no longer matches, a certificate in a company's old name, or a rule that changed since the shares were bought.",
      "This guide walks through how a share transfer works in India today, which papers the company and its registrar will ask for, and where requests most often go wrong.",
    ],
    sections: [
      {
        title: "Transfer, transmission and transposition",
        blocks: [
          "Three words are used for moving shares, and they are not the same thing. Using the wrong one is a quick way to have a request sent back.",
          {
            list: [
              { lead: "Transfer:", text: "the holder gives or sells the shares to someone else, by choice." },
              { lead: "Transmission:", text: "the shares pass to a nominee or legal heir after the holder's death." },
              { lead: "Transposition:", text: "the same joint holders stay on the shares, but the order of their names changes." },
            ],
          },
          "Each has its own form and its own set of supporting papers, so it is worth settling which one applies before anything is signed.",
        ],
      },
      {
        title: "Why physical shares cannot be transferred directly",
        blocks: [
          "Since 1 April 2019, SEBI has not allowed listed companies to register a transfer of shares held as paper certificates. A transfer can only be carried out once the shares are in a demat account.",
          "Transmission and transposition are still accepted for physical shares, but even there the company no longer hands back a new certificate. It issues a letter of confirmation, and the shares have to be dematerialised from that letter within a fixed period.",
          { note: "If you hold paper certificates and want to sell or gift them, the first job is dematerialisation, not transfer. The transfer follows from your demat account in a few clicks." },
        ],
      },
      {
        title: "Documents you will need",
        blocks: [
          "The registrar and transfer agent (RTA) checks every request against the folio. Have these ready before you start:",
          {
            list: [
              "Self-attested PAN and address proof of every holder",
              "A cancelled cheque, or a bank statement attested by the bank",
              "The KYC forms the RTA uses to update PAN, contact details, bank account and signature",
              "A nomination form, or a signed declaration opting out of nomination",
              "The original share certificates, if the shares are still on paper",
              "A client master list from your depository participant, showing the demat account in the same names",
            ],
          },
        ],
      },
      {
        title: "The process, step by step",
        blocks: [
          {
            steps: [
              { lead: "Update the folio.", text: "Bring PAN, address, bank details and signature up to date with the RTA. Nothing else moves until the folio is KYC compliant." },
              { lead: "Open or check the demat account.", text: "The names, and their order, must match the certificates exactly." },
              { lead: "Dematerialise the shares.", text: "Hand the certificates and the demat request form to your depository participant, who sends them to the RTA." },
              { lead: "Give the transfer instruction.", text: "Once the shares show in the account, an off-market transfer needs a delivery instruction slip, or its online equivalent, naming the receiving account." },
              { lead: "Confirm the credit.", text: "The receiver checks their holding statement, and both sides keep the paperwork for their tax records." },
            ],
          },
        ],
      },
      {
        title: "How long it takes and what it costs",
        blocks: [
          "A clean dematerialisation request is usually completed in two to three weeks. The transfer between demat accounts that follows takes a day or two.",
          "Stamp duty is payable on a transfer of shares, and for an off-market transfer it is collected by the depository. Your depository participant will also charge a small fee for each instruction. A gift between relatives is not taxed in the receiver's hands, but it should still be recorded with a simple gift deed.",
        ],
      },
      {
        title: "Common reasons a request is returned",
        blocks: [
          {
            list: [
              { lead: "Signature mismatch:", text: "the signature on record is decades old. A banker's attestation of the present signature fixes this." },
              { lead: "Name differences:", text: "initials on the certificate, a full name on the PAN card. An affidavit, sometimes with a gazette notice, is needed." },
              { lead: "Joint holder missing:", text: "one of the holders has passed away and the folio was never updated." },
              { lead: "Old company name:", text: "the company has since merged or been renamed, and the certificate has to be exchanged first." },
            ],
          },
          "None of these is unusual, and each has a standard remedy. The delay comes from finding out one problem at a time. A full check of the folio before the first form is filed saves months.",
        ],
      },
    ],
  },

  "claim-dividends-back-from-iepf": {
    intro: [
      "A dividend warrant posted to an old address. A bank account closed years ago. A family member who never mentioned the shares. That is how most dividends go unpaid, and if they stay unpaid long enough, they leave the company altogether.",
      "The money is not lost. It sits with the Investor Education and Protection Fund (IEPF), a fund run by the Government of India, and the rightful owner can claim it back at any time. Here is how.",
    ],
    sections: [
      {
        title: "How a dividend ends up with the IEPF",
        blocks: [
          "When a company declares a dividend, any amount not paid or claimed within 30 days is moved into its Unpaid Dividend Account. It stays there for seven years, and during that time you can still ask the company for it directly.",
          "After seven years the company must pass the money to the IEPF. If no dividend on those shares has been claimed for seven years in a row, the shares themselves are transferred too.",
          { note: "There is no time limit on claiming from the IEPF. A dividend transferred ten years ago can be claimed today, and so can the shares that went with it." },
        ],
      },
      {
        title: "Check what is lying in your name",
        blocks: [
          "Before filing anything, find out exactly what was transferred, and by which company.",
          {
            list: [
              { lead: "The IEPF website:", text: "search by the investor's name, or by folio number or demat account, to see unpaid amounts reported by every company." },
              { lead: "The company's website:", text: "listed companies publish a year-wise list of unpaid dividends and of shares sent to the IEPF." },
              { lead: "The registrar:", text: "the company's registrar and transfer agent can confirm the folio, the number of shares and the dividend for each year." },
            ],
          },
          "Try the name with and without initials, and with older spellings. Records from the 1980s and 1990s were typed by hand and are rarely consistent.",
        ],
      },
      {
        title: "What you need before you file",
        blocks: [
          {
            list: [
              "A demat account in the claimant's name, because shares are only returned in demat form",
              "A bank account linked to Aadhaar, for the dividend to be paid into",
              "PAN and Aadhaar of the claimant, self-attested",
              "The original share certificates, or proof of the holding if it was already in demat",
              "An entitlement letter from the company, which most companies now issue before a claim is filed",
              "For a deceased holder: the death certificate, and a succession certificate, probate or legal heir certificate",
            ],
          },
        ],
      },
      {
        title: "Filing Form IEPF-5",
        blocks: [
          {
            steps: [
              { lead: "Fill in the form online.", text: "Form IEPF-5 is filed on the Ministry of Corporate Affairs website, with the company's details, the folio and the amounts claimed." },
              { lead: "Save the acknowledgement.", text: "It carries the reference number your claim is tracked by." },
              { lead: "Send the papers to the company.", text: "A signed print of the form, the acknowledgement, an indemnity bond, an advance receipt and the supporting documents go to the company's nodal officer for IEPF." },
              { lead: "Wait for verification.", text: "The company checks the claim against its records and sends a verification report to the IEPF Authority." },
              { lead: "Receive the refund.", text: "Once the Authority approves the claim, the dividend is paid into your bank account and any shares are credited to your demat account." },
            ],
          },
        ],
      },
      {
        title: "Mistakes that delay a claim",
        blocks: [
          "Most claims that stall do so for reasons that have nothing to do with whether the money is yours.",
          {
            list: [
              "A name on the form that does not match the folio letter for letter",
              "Filing more than one claim for the same company in a financial year, which is not allowed",
              "An indemnity bond on stamp paper of the wrong value for the state",
              "Sending the papers to the registrar instead of the nodal officer",
              "A demat account held jointly when the folio was in a single name",
            ],
          },
        ],
      },
      {
        title: "Do not let it happen again",
        blocks: [
          "Once the money is back, a few small steps keep future dividends from going the same way: hold everything in demat, keep the bank account and address on it current, add a nominee, and look at the holding statement at least once a year.",
          "A dividend only needs to be claimed once in seven years to keep the shares safely in your name.",
        ],
      },
    ],
  },

  "physical-share-certificates-to-demat": {
    intro: [
      "Paper share certificates were how India invested for most of the last century. Many are still in lockers and old files, in good order and worth a great deal more than when they were bought.",
      "They cannot be sold in that form, though. This guide explains how to convert physical certificates into electronic holdings, and what to do when the certificate and your present records no longer agree.",
    ],
    sections: [
      {
        title: "Why demat is no longer optional",
        blocks: [
          "A listed share can only be bought, sold or transferred through a demat account. Since April 2019 companies do not register transfers of physical shares, and since 2022 even a duplicate or a consolidated certificate is issued as a letter of confirmation that has to be dematerialised.",
          "A paper certificate still proves that you own the shares. It simply cannot be used for anything until it is converted.",
        ],
      },
      {
        title: "Check the certificate against your records",
        blocks: [
          "Dematerialisation is a matching exercise. The registrar compares the certificate, the folio and your demat account, and any difference stops the request.",
          {
            list: [
              { lead: "Names:", text: "the demat account must carry the same names, in the same order, as the certificate." },
              { lead: "KYC:", text: "the folio needs your PAN, contact details, bank account and a current specimen signature." },
              { lead: "Company name:", text: "if the company has merged or been renamed, the certificate may first need to be exchanged." },
              { lead: "Face value:", text: "a split or consolidation may mean the certificate no longer shows the right number of shares." },
            ],
          },
          { note: "Folios without PAN, KYC details and a nomination choice can be frozen by the registrar. Updating them is the first step, even before you approach a depository participant." },
        ],
      },
      {
        title: "Open the right demat account",
        blocks: [
          "Any bank or broker registered as a depository participant can open the account. What matters is how it is held.",
          "Shares in a single name need an account in that single name. Shares held jointly by two people need a joint account with both of them, first and second holder in the same order as on the certificate. An existing account in a different combination of names will not do.",
        ],
      },
      {
        title: "The dematerialisation process",
        blocks: [
          {
            steps: [
              { lead: "Fill in the demat request form.", text: "One form for each company, listing the certificate numbers and the distinctive numbers printed on them." },
              { lead: "Deface the certificates.", text: "Each is marked \"Surrendered for dematerialisation\" and signed by every holder." },
              { lead: "Submit to your depository participant.", text: "They check the papers, raise the request electronically and send the certificates to the registrar." },
              { lead: "Registrar verification.", text: "The registrar confirms the certificates are genuine, not reported lost and not under any dispute." },
              { lead: "Credit to your account.", text: "The shares appear in your demat holding statement, usually within two to three weeks." },
            ],
          },
        ],
      },
      {
        title: "When the certificate is lost, torn or out of date",
        blocks: [
          "A missing certificate is not the end of the holding. The registrar can issue a duplicate against an affidavit and an indemnity bond, with a police complaint and a newspaper notice for holdings above a set value.",
          "Torn or faded certificates are replaced on surrender of the damaged original. Certificates in an old company name are exchanged under the scheme by which the company merged or changed its name. In each case what comes back is a letter of confirmation, valid for a limited time, which then goes through the demat process above.",
        ],
      },
      {
        title: "After the shares are credited",
        blocks: [
          "Check the holding statement against your list of certificates, share by share. Then update the bank account on the demat account so dividends arrive directly, add a nominee, and ask the company about any dividends from earlier years that were never paid.",
          "It is common to find that old dividends, and sometimes bonus shares, are waiting to be claimed once a folio is finally brought up to date.",
        ],
      },
    ],
  },

  "iepf-dividends-transferred-shares": {
    intro: [
      "When dividends go unclaimed for seven years, it is not only the money that moves to the IEPF. The shares that earned those dividends are transferred as well, and many investors only find out when a sale fails or a statement shows a zero balance.",
      "Both can be recovered, in a single claim. This article explains what you are entitled to and how the claim is put together.",
    ],
    sections: [
      {
        title: "Why the shares move along with the dividend",
        blocks: [
          "The Companies Act requires a company to transfer to the IEPF every share on which no dividend has been paid or claimed for seven consecutive years. The idea is to protect the holding, not to take it away: the shares are held in the IEPF Authority's demat account until the owner comes forward.",
          "Shares under a court order, a pledge or a similar restriction are left where they are.",
        ],
      },
      {
        title: "What exactly you can claim",
        blocks: [
          "A claim covers more than the shares as they stood on the day of transfer.",
          {
            list: [
              { lead: "The shares themselves:", text: "returned to your demat account in the same number." },
              { lead: "Unpaid dividends:", text: "every year's dividend that was transferred to the fund." },
              { lead: "Later dividends:", text: "dividends declared after the transfer are paid to the IEPF and are yours too." },
              { lead: "Bonus and split shares:", text: "anything issued on the holding while it was with the Authority." },
            ],
          },
          { note: "Voting rights on the shares stay frozen while they are with the IEPF, but every money benefit keeps adding up in your favour." },
        ],
      },
      {
        title: "Start with the entitlement letter",
        blocks: [
          "Before the claim is filed, the company or its registrar has to confirm what is due. You write to them with proof of identity and of the holding, and they issue an entitlement letter listing the shares and the dividend for each year.",
          "If the folio has gaps, such as a missing PAN, an old address or a holder who has died, this is the stage at which they are settled. A clean entitlement letter makes everything after it straightforward.",
        ],
      },
      {
        title: "One claim for both: Form IEPF-5",
        blocks: [
          {
            steps: [
              "File Form IEPF-5 online, entering the shares and the dividend amounts exactly as they appear on the entitlement letter.",
              "Print the form and the acknowledgement, and sign them.",
              "Attach the indemnity bond, the advance receipt, the entitlement letter, the original certificates if any, your client master list and a cancelled cheque.",
              "Send the full set to the company's nodal officer.",
              "Answer any query from the company quickly. An open query does not pause the clock on their side.",
            ],
          },
          "The company verifies the claim and reports to the IEPF Authority, which then releases the shares to your demat account and the dividend to your bank account.",
        ],
      },
      {
        title: "If the shareholder has passed away",
        blocks: [
          "Heirs can claim, but the order matters. The shares must first be shown to belong to the heir, through a will with probate, a succession certificate or a legal heir certificate, and the company records that in the entitlement letter.",
          "Where several heirs are entitled, they either claim together into a joint demat account, or the others sign a no-objection in favour of one of them.",
        ],
      },
      {
        title: "How long the claim takes",
        blocks: [
          "A well-prepared claim typically takes four to six months from filing to credit. Most of that is verification by the company, followed by approval at the Authority.",
          "Claims that return for correction can take a year or more. Nearly always the cause is a mismatch between the form, the entitlement letter and the demat account, which is why the preparation is worth the time.",
        ],
      },
    ],
  },

  "old-share-certificates-company-merger": {
    intro: [
      "You find a certificate for a company that no longer appears on any stock exchange. The name means nothing to your broker. Is it worth anything?",
      "Very often it is. Companies rarely vanish: they merge, change their names or are taken over, and the shareholders of the old company become shareholders of the new one. The certificate in your hand may stand for shares in a business you know well.",
    ],
    sections: [
      {
        title: "What a merger does to a share certificate",
        blocks: [
          "When two companies merge, the scheme approved by the tribunal sets out what the shareholders of the company being absorbed receive. The old shares are cancelled and new shares in the surviving company are allotted in their place.",
          "From that day the old certificate cannot be traded. It remains proof of your right to the new shares.",
        ],
      },
      {
        title: "Swap ratio and record date",
        blocks: [
          "Two terms decide how much you receive.",
          {
            list: [
              { lead: "Swap ratio:", text: "how many new shares are given for the old ones, for example 2 new shares for every 5 held." },
              { lead: "Record date:", text: "the date on which the list of shareholders is frozen. Whoever holds the shares that day receives the new ones." },
            ],
          },
          "If your holding does not divide evenly, the leftover fraction is not issued as a share. The fractions of all shareholders are pooled and sold, and each is paid their part in cash.",
        ],
      },
      {
        title: "Find out what your company became",
        blocks: [
          "A company may have gone through several changes since the certificate was printed. The trail usually ends in one of these:",
          {
            list: [
              { lead: "A new name:", text: "same company, same shares, a different name on the exchange." },
              { lead: "A merger:", text: "shares in the company that absorbed it, at the swap ratio." },
              { lead: "A demerger:", text: "shares in two or more companies in place of one." },
              { lead: "A delisting:", text: "the company still exists and may have an exit offer open to remaining shareholders." },
              { lead: "A liquidation:", text: "the business was wound up, and any payout came from the liquidator." },
            ],
          },
          "The Ministry of Corporate Affairs records, stock exchange notices and the registrar's files together tell the story, though piecing it together can take some digging.",
        ],
      },
      {
        title: "Exchange old certificates for new shares",
        blocks: [
          {
            steps: [
              { lead: "Identify the present registrar.", text: "It is the registrar of the surviving company, not the one named on the old certificate." },
              { lead: "Update the folio.", text: "PAN, address, bank details, signature and nomination, as for any physical holding." },
              { lead: "Surrender the old certificates.", text: "Send them with a request letter and the registrar's own forms." },
              { lead: "Receive the letter of confirmation.", text: "It states the new shares you are entitled to." },
              { lead: "Dematerialise.", text: "Lodge the letter with your depository participant within its validity to have the shares credited." },
            ],
          },
          { note: "Shares that were never exchanged are usually kept in an unclaimed suspense account. If their dividends stayed unclaimed for seven years, the shares will have moved on to the IEPF, and the claim is made there." },
        ],
      },
      {
        title: "Dividends and bonuses you may have missed",
        blocks: [
          "An unexchanged holding keeps earning. Dividends declared by the new company, bonus issues and splits all attach to it, and they are held back until the owner is identified.",
          "It is common for the value of what has built up over twenty or thirty years to be many times the worth of the original shares.",
        ],
      },
      {
        title: "When the company no longer exists",
        blocks: [
          "Some certificates do lead nowhere: the company was struck off or wound up with nothing left for shareholders. It is still worth a proper check before deciding that, because a struck-off name is often confused with a company that simply moved its registered office or merged.",
          "A short search by someone who does this every day will tell you which it is, and whether there is anything to recover.",
        ],
      },
    ],
  },

  "recover-unclaimed-shares-iepf-funds": {
    intro: [
      "Across India, shares and dividends worth thousands of crores of rupees are lying unclaimed. They belong to ordinary investors and their families: people who moved house, changed bank accounts, or inherited certificates they did not know what to do with.",
      "Under the Companies Act, a company cannot hold on to these forever. After seven years the unpaid dividends, and the shares they were paid on, are transferred to the Investor Education and Protection Fund (IEPF).",
      "The transfer does not end your ownership. It changes where you have to go to get your investment back.",
      "This guide covers the whole journey: how shares become unclaimed, what happens to physical and demat holdings, and the five steps to recover them from the IEPF.",
      "If you would rather have it handled for you, the Claim360 team does exactly this, from the first search to the final credit.",
    ],
    sections: [
      {
        title: "What happens to unclaimed shares?",
        blocks: [
          "A dividend that is not paid or claimed within 30 days of being declared goes into the company's Unpaid Dividend Account. It waits there for seven years. During that time the company writes to the shareholder's last known address and publishes the unpaid amounts on its website.",
          "If the dividend is still unclaimed after seven years, it is transferred to the IEPF. And if no dividend at all has been claimed on a holding for seven years in a row, the shares themselves are moved to the IEPF Authority's demat account.",
        ],
      },
      {
        title: "Why shares become unclaimed",
        blocks: [
          "Hardly anyone abandons an investment on purpose. Shares drift out of sight for ordinary reasons:",
          {
            list: [
              { lead: "Change of address:", text: "dividend warrants and company letters keep going to a home the family left years ago." },
              { lead: "A closed bank account:", text: "dividends sent electronically bounce back, and nobody is told." },
              { lead: "Death of the holder:", text: "the family does not know the shares exist, or does not know how to move them into their names." },
              { lead: "Lost certificates:", text: "paper certificates are misplaced, damaged, or locked away and forgotten." },
            ],
          },
        ],
      },
      {
        title: "Physical shares vs demat: what you need to know",
        blocks: [
          "Shares held in a demat account are transferred to the IEPF electronically. Your account simply shows a lower balance one day, with a corporate action as the reason. Physical shares are handled differently: the company issues a new certificate in place of yours, converts it to demat and moves it to the IEPF. The paper you hold stays in your hands but is cancelled in the company's books.",
          "Either way the recovery ends in the same place. The IEPF only returns shares to a demat account in the claimant's name, so opening one is part of every claim.",
        ],
      },
      {
        title: "Recover unclaimed shares from the IEPF in 5 steps",
        blocks: [
          "Recovery is a fixed process, and each stage rests on the one before it. Done in order, it is predictable.",
          { sub: "Step 1: Trace the holding and gather the documents" },
          "Start with what you have: old certificates, dividend counterfoils, a folio number, even a letter from the company. Search the IEPF website and the company's own unclaimed lists by name. The aim is a complete list of the companies, folios, shares and dividends involved.",
          { sub: "Step 2: Update KYC and open a demat account" },
          "The company's registrar needs your PAN, address, bank details and signature on the folio. Open a demat account in exactly the name the shares are held in, and link your bank account to Aadhaar for the dividend refund.",
          { sub: "Step 3: Get the entitlement letter" },
          "Write to the company or its registrar with proof of the holding. They confirm the shares and the dividend due for each year in an entitlement letter. For an inherited holding, the succession papers are checked at this point.",
          { sub: "Step 4: File Form IEPF-5" },
          "File the claim online on the Ministry of Corporate Affairs website. Then send the signed form, the acknowledgement, an indemnity bond, an advance receipt and the supporting documents to the company's nodal officer.",
          { sub: "Step 5: Verification and credit" },
          "The company checks the claim and sends its verification report to the IEPF Authority. Once the Authority approves it, the shares are credited to your demat account and the dividends to your bank account.",
        ],
      },
      {
        title: "How long does recovery take?",
        blocks: [
          "For a holding in your own name with the papers in order, expect four to six months from filing to credit. Inherited holdings, lost certificates and name differences add time, because each has to be settled with the company before the claim can be filed.",
          { note: "Only one claim can be filed for a company in a financial year. Leave out a folio or a year of dividend and it has to wait for the next year, so it pays to trace the full holding before filing." },
        ],
      },
      {
        title: "Common mistakes that delay recovery",
        blocks: [
          "The IEPF Authority rejects or returns a large share of claims. The reasons are nearly always avoidable:",
          {
            list: [
              { lead: "Names that do not match:", text: "the folio, the PAN, the Aadhaar and the demat account must agree, down to initials and spelling." },
              { lead: "Incomplete documents:", text: "a missing indemnity bond, an unsigned form, or stamp paper of the wrong value sends the claim back." },
              { lead: "Skipping the entitlement letter:", text: "filing on guessed numbers means the claim will not match the company's records." },
            ],
          },
        ],
      },
      {
        title: "Conclusion: your investment is still yours",
        blocks: [
          "A transfer to the IEPF feels final, but it is not. The law keeps the shares and the dividends in trust for the rightful owner, with no deadline for claiming them. What stands between you and your investment is a process, and a process can be followed.",
          "At Claim360 we trace holdings, settle the paperwork with companies and registrars, file the claim and follow it through to the credit. If you think there may be shares or dividends waiting in your family's name, a short conversation is the easiest way to find out.",
        ],
      },
    ],
  },

  "inherited-shares-transmission": {
    intro: [
      "When a shareholder passes away, their shares do not move to the family by themselves. They stay in the name of the person who has died until someone asks the company to change it, and that request has a name of its own: transmission.",
      "The process is not difficult, but the papers needed depend on how the shares were held. This guide sets out each case.",
    ],
    sections: [
      {
        title: "Transmission is not a transfer",
        blocks: [
          "A transfer is a holder choosing to pass shares to someone else. Transmission happens by operation of law, on death. There is no sale, no price and no stamp duty, and no transfer deed is signed.",
          "The heir or nominee simply proves two things: that the holder has died, and that they are the person entitled to the shares.",
        ],
      },
      {
        title: "Three situations, three routes",
        blocks: [
          {
            list: [
              { lead: "Joint holding:", text: "the surviving holder asks for the deceased's name to be removed. A death certificate and the survivor's KYC are enough." },
              { lead: "Single holder with a nominee:", text: "the nominee applies with the death certificate and their own identity papers. This is the quickest route." },
              { lead: "Single holder, no nominee:", text: "the legal heirs have to establish their right, which is where most of the work lies." },
            ],
          },
          { note: "A nominee receives the shares as a trustee for the legal heirs. If there is a will or a dispute within the family, the nomination does not settle who finally owns them." },
        ],
      },
      {
        title: "Documents each legal heir needs",
        blocks: [
          "Where there is no nominee, the registrar will ask for one of the following, depending on the value of the holding:",
          {
            list: [
              "A succession certificate from the court",
              "A probated will, or letters of administration",
              "A legal heir certificate issued by the competent authority",
            ],
          },
          "For smaller holdings SEBI allows a simpler set: a legal heir certificate or a family settlement, an indemnity bond, and a no-objection from the other heirs. Every claimant also gives their own PAN, address proof and bank details.",
        ],
      },
      {
        title: "The transmission process",
        blocks: [
          {
            steps: [
              { lead: "List the holdings.", text: "Gather certificates, demat statements and dividend records for every company." },
              { lead: "Open a demat account.", text: "In the name of the heir or heirs who will hold the shares." },
              { lead: "Apply to each registrar.", text: "Send the transmission request form with the death certificate and the succession papers, each attested as the registrar requires." },
              { lead: "Receive the letter of confirmation.", text: "For physical shares, the registrar issues it in the heir's name." },
              { lead: "Dematerialise.", text: "Lodge the letter with the depository participant so the shares are credited." },
            ],
          },
          "Shares already in a demat account are simpler: the request goes to the depository participant, who moves them into the heir's account.",
        ],
      },
      {
        title: "If the shares have already moved to the IEPF",
        blocks: [
          "Families often learn about a holding many years after the death, by which time the dividends have been unclaimed for more than seven years and the shares are with the IEPF.",
          "The heirs can still claim. The company first confirms their right in an entitlement letter, and the claim is then filed in Form IEPF-5 in the heirs' names.",
        ],
      },
      {
        title: "A word on tax",
        blocks: [
          "Receiving shares by inheritance is not taxed. Tax arises only when the heir sells, and the gain is worked out from what the original holder paid, counting the time they held the shares as well.",
          "Keep the transmission papers and whatever record exists of the original purchase. They will be needed on the day the shares are sold.",
        ],
      },
    ],
  },

  "iepf-share-recovery-guide": {
    intro: [
      "Lost track of shares you or your parents once held? You are far from alone. Every year companies transfer lakhs of shares to the Investor Education and Protection Fund because their owners could not be reached.",
      "Getting them back is a matter of following the right steps in the right order. This guide takes you through them, and shows where Claim360 can take the work off your hands.",
    ],
    sections: [
      {
        title: "First, confirm the shares are with the IEPF",
        blocks: [
          "Not every missing share is with the IEPF. Some are still in the company's records and only need the folio updated; others sit in an unclaimed suspense account after a merger.",
          "Search the IEPF website by the holder's name, check the company's published list of shares transferred, and ask the registrar for the present status of the folio. The answer decides which process applies.",
        ],
      },
      {
        title: "Put your papers in order",
        blocks: [
          "The claim is only as strong as the documents behind it. Before filing, collect:",
          {
            list: [
              { lead: "Proof of the holding:", text: "original certificates, or a demat statement showing the transfer to the IEPF." },
              { lead: "Proof of identity:", text: "PAN and Aadhaar, with the name exactly as on the folio." },
              { lead: "A demat account:", text: "in the claimant's name, with a client master list from the depository participant." },
              { lead: "A bank account:", text: "linked to Aadhaar, with a cancelled cheque." },
              { lead: "Proof of succession:", text: "if the holder has died, the papers that show your right to the shares." },
            ],
          },
          { note: "Where the name on the certificate and the name on your PAN differ, settle it with the registrar first. A claim filed with mismatched names will come back." },
        ],
      },
      {
        title: "The recovery, step by step",
        blocks: [
          {
            steps: [
              { lead: "Request the entitlement letter.", text: "The company confirms the number of shares and the dividends transferred." },
              { lead: "File Form IEPF-5 online.", text: "Enter the details exactly as on the entitlement letter and save the acknowledgement." },
              { lead: "Prepare the indemnity bond and advance receipt.", text: "On stamp paper of the value your state requires, signed and witnessed." },
              { lead: "Send the claim to the nodal officer.", text: "Signed form, acknowledgement and all supporting papers, by a trackable post." },
              { lead: "Company verification.", text: "The company checks the claim and files its report with the IEPF Authority." },
              { lead: "Approval and credit.", text: "The Authority releases the shares to your demat account and the dividends to your bank." },
            ],
          },
        ],
      },
      {
        title: "What can go wrong",
        blocks: [
          "Claims are returned more often than they are rejected outright, but each return costs weeks.",
          {
            list: [
              "The company's verification report is delayed or incomplete",
              "The claim covers some folios or years and misses others",
              "A joint holder or co-heir has not signed",
              "The demat account is in a different combination of names from the folio",
            ],
          },
          "Following up with the company's nodal officer, politely and in writing, is as much a part of the process as the filing itself.",
        ],
      },
      {
        title: "How Claim360 helps",
        blocks: [
          "We begin with a free search of what is held in your family's name. From there our team handles the registrar correspondence, the entitlement letter, the drafting and filing of the claim, and the follow-up until the shares are in your account.",
          "You stay informed at each stage, and you sign only what you have read and understood.",
        ],
      },
    ],
  },

  "unclaimed-dividends": {
    intro: [
      "Dividends are small amounts, paid quietly, a few times a year. That is exactly why they are easy to miss, and why so many of them pile up unpaid for years.",
      "If you or your family have held shares for a long time, there is a fair chance some dividends never reached you. Here is how to find them and claim them.",
    ],
    sections: [
      {
        title: "Why dividends go unpaid",
        blocks: [
          {
            list: [
              { lead: "Old bank details:", text: "the account on the folio was closed or merged into another bank." },
              { lead: "Old address:", text: "warrants were posted to a house the family has left." },
              { lead: "Warrants never banked:", text: "a cheque for a small sum was put aside and went out of date." },
              { lead: "An unknown holding:", text: "the shares belonged to a parent or grandparent, and nobody knew." },
            ],
          },
          "In each case the company still owes the money. It is kept apart from the company's own funds until it is claimed.",
        ],
      },
      {
        title: "Where the money is kept",
        blocks: [
          "For the first seven years, an unpaid dividend stays in the company's Unpaid Dividend Account. You claim it from the company through its registrar, and it is paid straight into your bank account.",
          "After seven years it is transferred to the IEPF, and the claim is made to the IEPF Authority instead.",
          { note: "Seven unclaimed years in a row also send the shares themselves to the IEPF. Claiming even one dividend in that time keeps the shares in your name." },
        ],
      },
      {
        title: "How to find dividends in your name",
        blocks: [
          {
            steps: [
              "List every company the family is known to have held shares in, from certificates, old tax returns and bank statements.",
              "Look up each company's unpaid dividend list, published on its website year by year.",
              "Search the IEPF website by name for amounts already transferred.",
              "Ask the registrar for a statement of the folio, showing each dividend and whether it was paid.",
            ],
          },
        ],
      },
      {
        title: "Claiming from the company",
        blocks: [
          "For dividends less than seven years old, write to the registrar with the folio number, your PAN, a cancelled cheque and the KYC forms. If the old warrant is still with you, send it back with the request.",
          "Once the folio is updated, the unpaid amounts are credited to your bank account, usually within a few weeks.",
        ],
      },
      {
        title: "Claiming from the IEPF",
        blocks: [
          "Older dividends need Form IEPF-5, filed online and then sent, signed, to the company's nodal officer with an indemnity bond and proof of identity. The company verifies the claim and the IEPF Authority pays it into an Aadhaar-linked bank account.",
          "If shares were transferred as well, they are claimed in the same form and returned to your demat account.",
        ],
      },
      {
        title: "Keep future dividends coming",
        blocks: [
          "Hold the shares in demat, keep one active bank account linked to it, and add a nominee. Review the annual statement from your depository each year and compare it with the dividends that reached your bank.",
          "A few minutes once a year is all it takes to make sure nothing goes unclaimed again.",
        ],
      },
    ],
  },
};

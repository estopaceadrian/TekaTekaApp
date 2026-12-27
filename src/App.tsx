import { lazy, Suspense } from 'react'
import './App.css'

const PhBasemap = lazy(() => import('./map/PhBasemap'))

const rights = [
  {
    title: 'Ask who is stopping you',
    body: 'You may ask the apprehending officer for their full name, agency, and identification. LTO-deputized officers typically carry a mission or deployment order that states their authority.',
  },
  {
    title: 'Ask what the alleged violation is',
    body: 'You may ask for the specific traffic rule you are accused of breaking, and how and when any fine can be settled.',
  },
  {
    title: 'Expect a citation ticket',
    body: 'A traffic stop for an alleged violation is documented with a citation ticket. Keep that ticket. It is the record of the alleged offense and of the settlement period.',
  },
  {
    title: 'License confiscation at the roadside',
    body: 'The Department of Transportation issued Memorandum Circular No. 001-2026, which the LTO has described as prohibiting confiscation of a driver’s license at the moment of apprehension. News reports of the LTO guidelines say an unsettled violation is instead flagged in LTO systems. LTO has also stated that local government traffic enforcers may issue citation tickets and have no legal basis to confiscate a driver’s license.',
  },
  {
    title: 'Settlement window',
    body: 'Under the LTO guidelines reported after the 9 January 2026 DOTr memorandum, a motorist has 15 working days from the date of apprehension to settle the violation. Working days exclude Saturdays, Sundays, declared holidays, and days when government work is suspended. Those reports also say failure to settle in that period can trigger a 30-day license suspension, without removing the unpaid fines.',
  },
  {
    title: 'You may explain and contest',
    body: 'You may explain the circumstances of the stop. If you dispute the citation, use the contest process of the issuing agency and keep copies of the ticket and any payment or filing records.',
  },
  {
    title: 'Pay only through official channels',
    body: 'Settle fines at the office or payment channel named on the citation. Do not hand cash to an officer on the roadside as an informal settlement.',
  },
]

function App() {
  return (
    <main className="page">
      <article className="card">
        <p className="eyebrow">Philippines · motorists</p>
        <h1>Know your rights at a traffic stop</h1>
        <p className="lede">
          A short, factual summary of points commonly cited for drivers in the
          Philippines. Rules can change, and local practice can differ. This
          page is general information, not legal advice.
        </p>

        <ol className="rights">
          {rights.map((item) => (
            <li key={item.title}>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </li>
          ))}
        </ol>

        <aside className="note">
          <h2>Carry the usual documents</h2>
          <p>
            Drivers are expected to carry a valid driver’s license and the
            vehicle’s current registration papers (OR/CR) while driving. Failure
            to present them is itself a cited violation under LTO schedules.
          </p>
        </aside>

        <footer className="sources">
          <p>
            Sources used for this summary: LTO public statements on license
            confiscation and DOTr Memorandum Circular No. 001-2026, as reported
            by GMA News (13 January 2026) and Inquirer (1 August 2026); LTO
            eLearning materials on driver duties and citation of violations.
            Confirm current rules with LTO or a qualified lawyer before relying
            on them in a dispute.
          </p>
        </footer>
      </article>

      <section className="map-panel" aria-label="Philippines basemap">
        <Suspense
          fallback={<div className="map-fallback">Loading Philippines map…</div>}
        >
          <PhBasemap />
        </Suspense>
      </section>
    </main>
  )
}

export default App

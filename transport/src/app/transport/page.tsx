import Link from "next/link";
import styles from "../page.module.css";
import PageHeader from "../page-header";

const buses = [{ number: "BUS No 1", name: "BUS No 1" }];

const routes = [{ name: "Route 1", bus: "BUS No 1", stops: 5 }];

const members = [
  { name: "Pavan", stop: "Stop 1", bus: "BUS No 1" },
  { name: "Hari", stop: "Stop 1", bus: "BUS No 1" },
  { name: "Kavya", stop: "Stop 1", bus: "BUS No 1" },
  { name: "sampath", stop: "Stop 1", bus: "BUS No 1" },
];

const summaries = [
  { label: "Total no of Buses", count: buses.length, href: "#bus-data" },
  { label: "Total no of Routes", count: routes.length, href: "#route-data" },
  { label: "Total no of Members", count: members.length, href: "#members" },
];

export default function TransportPage() {
  return (
    <div className={styles.page}>
      <PageHeader title="Transport Page" currentPage="Transport Page" />

      <main className={styles.dashboard} id="dashboard">
        <Link className="link-button" href="/">
          Manage Bus Details
        </Link>
        <section className={styles.summary} aria-label="Transport totals">
          {summaries.map((summary) => (
            <article className={styles.summaryCard} key={summary.label}>
              <p>
                {summary.label} : <strong>{summary.count}</strong>
              </p>
              <a href={summary.href}>View</a>
            </article>
          ))}
        </section>

        <section className={styles.dataSection} id="bus-data">
          <h2>Bus Data</h2>
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Sl No</th>
                  <th scope="col">Vehicle Number</th>
                  <th scope="col">Vehicle Name</th>
                </tr>
              </thead>
              <tbody>
                {buses.map((bus, index) => (
                  <tr key={bus.number}>
                    <td>{index + 1}</td>
                    <td>{bus.number}</td>
                    <td>{bus.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.dataSection} id="route-data">
          <h2>Route Data</h2>
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Sl No</th>
                  <th scope="col">Route Name</th>
                  <th scope="col">Bus Name</th>
                  <th scope="col">No Of Stops</th>
                </tr>
              </thead>
              <tbody>
                {routes.map((route, index) => (
                  <tr key={route.name}>
                    <td>{index + 1}</td>
                    <td>{route.name}</td>
                    <td>{route.bus}</td>
                    <td>{route.stops}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.dataSection} id="members">
          <h2>Members in Route</h2>
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Sl No</th>
                  <th scope="col">Student Name</th>
                  <th scope="col">Stop Name</th>
                  <th scope="col">Bus Name</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member, index) => (
                  <tr key={member.name}>
                    <td>{index + 1}</td>
                    <td>{member.name}</td>
                    <td>{member.stop}</td>
                    <td>{member.bus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

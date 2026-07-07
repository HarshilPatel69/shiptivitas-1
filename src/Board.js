import React from 'react';
import Dragula from 'dragula';
import 'dragula/dist/dragula.css';
import Swimlane from './Swimlane';
import './Board.css';

export default class Board extends React.Component {
  constructor(props) {
    super(props);
    const clients = this.getClients();
    // Acceptance criteria: every task should initially show in the Backlog
    // swimlane, so we start every card in "backlog" regardless of the raw
    // status that ships with the data.
    this.state = {
      clients: {
        backlog: clients.map(client => ({ ...client, status: 'backlog' })),
        inProgress: [],
        complete: [],
      }
    }
    this.swimlanes = {
      backlog: React.createRef(),
      inProgress: React.createRef(),
      complete: React.createRef(),
    }
    // Maps each swimlane key to the status a card should take once it lands
    // in that lane. Used to recolour cards on drop.
    this.laneStatus = {
      backlog: 'backlog',
      inProgress: 'in-progress',
      complete: 'complete',
    };
  }

  getClients() {
    return [
      ['1','Stark, White and Abbott','Cloned Optimal Architecture', 'in-progress'],
      ['2','Wiza LLC','Exclusive Bandwidth-Monitored Implementation', 'complete'],
      ['3','Nolan LLC','Vision-Oriented 4Thgeneration Graphicaluserinterface', 'backlog'],
      ['4','Thompson PLC','Streamlined Regional Knowledgeuser', 'in-progress'],
      ['5','Walker-Williamson','Team-Oriented 6Thgeneration Matrix', 'in-progress'],
      ['6','Boehm and Sons','Automated Systematic Paradigm', 'backlog'],
      ['7','Runolfsson, Hegmann and Block','Integrated Transitional Strategy', 'backlog'],
      ['8','Schumm-Labadie','Operative Heuristic Challenge', 'backlog'],
      ['9','Kohler Group','Re-Contextualized Multi-Tasking Attitude', 'backlog'],
      ['10','Romaguera Inc','Managed Foreground Toolset', 'backlog'],
      ['11','Reilly-King','Future-Proofed Interactive Toolset', 'complete'],
      ['12','Emard, Champlin and Runolfsdottir','Devolved Needs-Based Capability', 'backlog'],
      ['13','Fritsch, Cronin and Wolff','Open-Source 3Rdgeneration Website', 'complete'],
      ['14','Borer LLC','Profit-Focused Incremental Orchestration', 'backlog'],
      ['15','Emmerich-Ankunding','User-Centric Stable Extranet', 'in-progress'],
      ['16','Willms-Abbott','Progressive Bandwidth-Monitored Access', 'in-progress'],
      ['17','Brekke PLC','Intuitive User-Facing Customerloyalty', 'complete'],
      ['18','Bins, Toy and Klocko','Integrated Assymetric Software', 'backlog'],
      ['19','Hodkiewicz-Hayes','Programmable Systematic Securedline', 'backlog'],
      ['20','Murphy, Lang and Ferry','Organized Explicit Access', 'backlog'],
    ].map(companyDetails => ({
      id: companyDetails[0],
      name: companyDetails[1],
      description: companyDetails[2],
      status: companyDetails[3],
    }));
  }

  componentDidMount() {
    // Wire up Dragula across the three swimlane drag columns so cards can be
    // dragged within a lane (reorder) or between lanes.
    this.drake = Dragula([
      this.swimlanes.backlog.current,
      this.swimlanes.inProgress.current,
      this.swimlanes.complete.current,
    ]);
    this.drake.on('drop', () => {
      this.onDrop();
    });
  }

  componentWillUnmount() {
    if (this.drake) {
      this.drake.destroy();
    }
  }

  /**
   * Handle a card being dropped. Dragula physically moves the DOM node, which
   * would desync React's virtual DOM. So we:
   *   1. Read the resulting DOM order of every lane (the new arrangement).
   *   2. Revert Dragula's DOM change with drake.cancel(true) — this works
   *      because drake.dragging is still true during the 'drop' event, so the
   *      node is moved back to where React expects it.
   *   3. setState with the captured arrangement so React re-renders cleanly,
   *      updating both order and card colour (via each card's new status).
   */
  onDrop() {
    // Look up every current client by id so we can rebuild the lanes.
    const clientsById = {};
    ['backlog', 'inProgress', 'complete'].forEach(laneKey => {
      this.state.clients[laneKey].forEach(client => {
        clientsById[client.id] = client;
      });
    });

    // Capture the new DOM order for each lane before reverting.
    const updatedClients = { backlog: [], inProgress: [], complete: [] };
    const laneRefs = {
      backlog: this.swimlanes.backlog.current,
      inProgress: this.swimlanes.inProgress.current,
      complete: this.swimlanes.complete.current,
    };
    Object.keys(laneRefs).forEach(laneKey => {
      const cardEls = Array.from(laneRefs[laneKey].querySelectorAll('.Card'));
      cardEls.forEach(cardEl => {
        const id = cardEl.getAttribute('data-id');
        const client = clientsById[id];
        if (client) {
          updatedClients[laneKey].push({
            ...client,
            status: this.laneStatus[laneKey],
          });
        }
      });
    });

    // Revert Dragula's DOM mutation so React remains the source of truth,
    // then apply the captured arrangement through React.
    this.drake.cancel(true);
    this.setState({ clients: updatedClients });
  }

  renderSwimlane(name, clients, ref) {
    return (
      <Swimlane name={name} clients={clients} dragulaRef={ref}/>
    );
  }

  render() {
    return (
      <div className="Board">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-4">
              {this.renderSwimlane('Backlog', this.state.clients.backlog, this.swimlanes.backlog)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('In Progress', this.state.clients.inProgress, this.swimlanes.inProgress)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('Complete', this.state.clients.complete, this.swimlanes.complete)}
            </div>
          </div>
        </div>
      </div>
    );
  }
}

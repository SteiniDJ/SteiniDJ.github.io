document.addEventListener('DOMContentLoaded',function() {
  Forum.init();
});

/**
 * Virkni fyrir spjallborð. Geymum færslur í fylki þar sem hver færsla er
 * {
 *    name: 'Nafn',
 *    text: 'Texti',
 *    replies: [
 *      {
 *        name: 'Nafn 2',
 *        text: 'Texti 2'
 *      },
 *      ...
 *    ]
 *  }
 */
var Forum = (function() {

  /**
   * Lykill fyrir localstorage, geymum *allar* færslur undir þessum lykli í
   * fylki sem er breytt í JSON streng með JSON.stringify() og til baka í fylki
   * með JSON.parse()
   */
  var LOCALSTORAGE = 'forum';
  var entryStorage = [];

  /**
   * Inngangur í forrit, viljum:
   *  1. Athuga hvort við eigum vistuð gögn í localStorage, ef svo er,
   *     hlaða þeim inn (yfir allt sem er til staðar nú þegar)
   *  2. Ef engin gögn, finna gögn sem eru nú þegar til staðar og vista þau í
   *     localStorage
   *  3. Binda event handlera við nýja færslu form og nýtt svar form
   *  4. Binda "takmarkara" við alla reiti
   *
   * Þegar ný færsla eða nýtt svar er búið til, er góð leið að finna _allar_
   * færslur og svör úr DOM og vista það, getum þá samnýtt fall úr 1. í það og
   * losnum við tvöfalt bókhald, eitt í DOM og annað í kóða.
   */
  function init() {
    let newEntryButton = document.getElementById('new-entry-button');
    newEntryButton.addEventListener('click', (e) => newEntryHandler(e));
    load(LOCALSTORAGE);
    if(localStorage.getItem(LOCALSTORAGE) === null){
        // addEntry("Juan Cenus","Það er vont veður í dag.");
        // addReply(NodeList[0],"Steini","Test");
        createEntryAndReply();
    }

    var inputText = document.getElementById('new-entry-text');
    var inputReply = document.getElementById('exampleInputEmail2');

    inputText.addEventListener('input', function()
        {
            if(inputText.value.length > 999){
                constrainText();
                let newStr = inputText.value;
                inputText.value = newStr.substring(0, 1000);
            }
        });

    inputReply.addEventListener('input', function()
        {
            if(inputReply.value.length > 299){
                constrainText();
                let newStr = inputReply.value;
                inputReply.value = newStr.substring(0, 300);
            }
        });
    }

  /**
   * Finnur núverandi færslur á síðu og skilar í gagnastrúktúr
   *
  * @return {array} Fylki af færslum á núverandi síðu í gagnastrúktúr
   */
  function parseEntries(entryStorage = []) {
    entryStorage = [];
    let entries = document.querySelectorAll('div.entry');

    let entriesArray = Array.from(entries, entry => {
      let repliesArr = [];
      let repliesNode = entry.nextElementSibling.children[0];
      let replies = repliesNode.getElementsByClassName('reply');

      Array.from(replies).map(reply => {
        repliesArr.push({
          "name": reply.getElementsByTagName('h4')[0].textContent,
          "text": reply.getElementsByTagName('p')[0].textContent
      });
  });

      entryStorage.push({
        "name": entry.getElementsByTagName('h3')[0].textContent,
        "text": entry.getElementsByTagName('p')[0].textContent,
        "replies": repliesArr
    });
    });

    save(LOCALSTORAGE, entryStorage);
  }

  /**
   * Finnur svör við færslum úr DOMi
   *
   * @param {node} element DOM element fyrir færslum
   *
   * @return {array} Fylki af svörum, tómt ef engin svör
   */
  function parseReplies(element) {
    // Done in parseEntries()
  }

  /**
   * Event handler fyrir nýja færslu. Bætir nýrri færslu við DOM.
   * Setur nafn í alla aðra input reiti
   *
   * @param {object} e Event frá formi
   */
  function newEntryHandler(e) {
    e.preventDefault();

    let newEntryName = document.getElementById('new-entry-name').value;
    let newEntryText = document.getElementById('new-entry-text').value;

    addEntry(newEntryName, newEntryText);

    //setName(newEntryName);
  }

  /**
   * Event handler fyrir nýtt svar. Bætir nýrri færslu við DOM útfrá e.target
   * Setur nafn í alla aðra input reiti
   *
   * @param {object} e Event frá formi
   */
  function newReplyHandler(e) {
    e.preventDefault();
    let repliesNode = e.currentTarget.parentElement.parentElement.childNodes[1];
    let name = e.target.form[0].value;
    let reply = e.target.form[1].value;

    addReply(repliesNode, name, reply);
    parseEntries(entryStorage);
    //setName(name);
  }

  /**
   * Event handler fyrir skrif í box, leyfir ekki að skrifa ef stafir eru fleiri
   * en maxChars og birtir þá skilaboð um það.
   * Hint: Getum notað constrainText.bind(null, 100) í addEventListener
   *
   * @param {number} maxChars Hámark stafa sem má vera
   * @param {object} e Event frá formi
   */
  function constrainText( obj ) {
      alert('Too long');
  }

  /**
   * Bætir nýju svari við DOM undir repliesNode
   *
   * @param {string} name Nafn fyrir svar
   * @param {string} text Texti á svar
   */
  function addReply(repliesNode, name, text) {
    let newReply = `
      <div class="reply well">
        <h4 class="name">${ name }</h4>
        <p class="text">${ text }</p>
      </div>
    `;
    repliesNode.innerHTML += newReply;
  }

  function setName(name) {
    var nameInputs = document.querySelectorAll('[name="name"]');

    for(var i = 0; i<nameInputs.length; i++) {
      nameInputs[i].value = name;
    }
  }

  /**
   * Bætir nýrri færslu við DOM
   *
   * @param {string} name Nafn fyrir færslu
   * @param {string} text Texti á færslu
   */
  function addEntry(name, text) {
    let entries = document.querySelector('.entries');

    let newEntry = `
      <div class="entry">
        <h3>${ name }</h3>
        <p>${ text }</p>
      </div>
      <div>
      <div id="replies"></div>
        ${ createReplyForm() }
      </div>
      <hr>
    `;

    entries.innerHTML += newEntry;

    // Add event listeners to the reply buttons
    let newReplyButtons = document.getElementsByClassName('new-reply-button');
    for(let el of newReplyButtons) {
      el.addEventListener('click', (e) => newReplyHandler(e));
    }

    parseEntries(entryStorage);
  }

  /**
   * Býr til DOM tré fyrir reply form. Nýtir createFormGroup fall til að búa til
   * input, bætir við takka með icon.
   * Hint: Til að laga spacing mál er nóg að bæta við ' ' á eftir form-group
   *
   * @return {node} DOM node fyrir reply form
   */
  function createReplyForm() {

    return `
      <form class="form-inline">
        <div class="form-group">
          <input type="text" class="form-control" id="exampleInputName2" name="name" placeholder="Nafn">
        </div>
        <div class="form-group">
          <input type="text" class="form-control" id="exampleInputEmail2" name="name" placeholder="Svar">
        </div>
        <button name="new-reply-button" id="new-reply-button" type="button" class="new-reply-button btn btn-primary">
          <span class="glyphicon glyphicon-pencil" aria-hidden="true"></span> Svara
        </button>
      </form>
    `;
  }

  /**
   * Býr til DOM tré fyrir form group.
   *
   * @param {string} label Label á form
   * @param {string} name Nafn á input
   *
   * @return {node} DOM node fyrir form group
   */
  function createFormGroup(label, name) {
    // Just done in createReplyForm function...
  }

  /**
   * Sækir færslur úr localStorage og skilar í fylki
   *
   * @param {string} key Lykill sem við notum í localStorage
   * @param {array} Fylki af færslum til að vista
   */
  function save(key, items) {
    localStorage.setItem(key, JSON.stringify(items));
  }

  /**
   * Sækir færslur úr localStorage og skilar í fylki
   *
   * @param {string} key Lykill sem við notum í localStorage
   *
   * @return {array} Fylki af færslum í localStorage ef einhverjar
   * @return {null} Ef engin færsla til staðar í localStorage
   *
   * Parse JSON sem Array
   * Fara í gegnum entries og bæta við, bæta svo við replies
   *
   */
  function load(key) {
      if(localStorage.getItem(key)){

      } else {
          return;
      }
      let storedContent = JSON.parse(localStorage.getItem(key));
      let entries = document.querySelector('.entries');
      let storedEntries = Array.from(storedContent, entry => {
          let appendReply = "";

          let storedReplies = Array.from(entry.replies, reply => {
              let newReply = `
                <div class="reply well">
                  <h4 class="name">${ reply.name }</h4>
                  <p class="text">${ reply.text }</p>
                </div>
              `;
              appendReply += newReply;
          });

          let newEntry = `
            <div class="entry">
              <h3>${ entry.name }</h3>
              <p>${ entry.text }</p>
            </div>
            <div>
            <div id="replies">${ appendReply }</div>
              ${ createReplyForm() }
            </div>
            <hr>
          `;
          entries.innerHTML += newEntry;

          // Add event listeners to the reply buttons
          let newReplyButtons = document.getElementsByClassName('new-reply-button');
          for(let el of newReplyButtons) {
            el.addEventListener('click', (e) => newReplyHandler(e));
          }
      });
  }

  function createEntryAndReply() {
      let entries = document.querySelector('.entries');
      let newEntry = `
        <div class="entry">
          <h3>Juan</h3>
          <p>Not enough bandwidth. Good optics we've got to manage that low hanging fruit and pig in a python, and thinking outside the box. Overcome key issues to meet key milestones. Value prop guerrilla marketing. Put a record on and see who dances price point, yet thought shower, and strategic fit granularity, or can I just chime in on that one. Cannibalize killing it, yet we need to socialize the comms with the wider stakeholder community and move the needle can I just chime in on that one. </p>
        </div>
        <div class="reply well">
          <h4 class="name">Steini</h4>
          <p class="text">Lorem ipsum dolor sit amet, consectetur adipisicing elit. Rem mollitia porro temporibus veniam repudiandae quis ut, alias voluptates. Explicabo sunt incidunt sequi minus quaerat excepturi iste officia dolor quasi, enim autem laboriosam. Necessitatibus, esse quibusdam aspernatur rem. Earum quod voluptatum illo, saepe quos magni sed facere qui distinctio eveniet soluta harum, impedit ex ducimus odio debitis dolor ea tenetur laudantium aut. Odio incidunt harum eum, fuga modi deserunt delectus explicabo aperiam ipsam iusto beatae obcaecati sit expedita est qui ipsa amet aliquid optio voluptatibus cum dignissimos? Eos perspiciatis voluptatibus hic doloribus ipsum, perferendis deserunt quasi. Voluptate impedit maiores aperiam a ut optio id tenetur, exercitationem officiis at sunt quidem minima magni dolor et vitae rem quibusdam neque qui itaque, fugit incidunt ducimus veniam maxime! Porro eveniet minus laborum doloribus, quae vero eligendi earum, perferendis blanditiis commodi a delectus aliquam repellendus quod tenetur autem dolore laboriosam itaque officia, dolorem ad. Minima!
</p>
        </div>
        <div>
        <div id="replies"></div>
          ${ createReplyForm() }
        </div>
        <hr>
      `;

      entries.innerHTML = newEntry;
      // Add event listeners to the reply buttons
      let newReplyButtons = document.getElementsByClassName('new-reply-button');
      for(let el of newReplyButtons) {
        el.addEventListener('click', (e) => newReplyHandler(e));
      }
  }

  return {
    init: init
  };
})();

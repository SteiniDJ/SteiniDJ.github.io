document.addEventListener('DOMContentLoaded', function() {
    flights();
});

let flights = (function() {
    // Default stillingar skilgreindar. Appið mun alltaf opnast á íslensku og sýnir komur.
    let defaultLanguage = "is";
    let defaultState = "arrivals";

    // Takkar skilgreindir.
    const btnLangIcelandic = document.querySelector("button.icelandic");
    const btnLangEnglish = document.querySelector("button.english");
    const btnDepartures = document.querySelector("button.departures");
    const btnArrivals = document.querySelector("button.arrivals");
    const headerTitle = document.querySelector("h1#titleHeader");

    // Taflan skilgreind svo öll function innan flights(); hafi aðgang að henni
    let flightsTables = document.querySelector('.flightsTable');

    function createHeaders(defaultLanguage, defaultState) {
        /**
         * Tekur tvö gildi: tungumál og komu/brottfarir
         * Býr til header fyrir HTML töflu.
         * is/enDepartures nær bæði yfir komu og brottfarir til að einfalda kóða.
         */

        /* Ensk heiti skilgreind */

        const enSchedule = "Schedule";
        let enDepartures = "";
        if (defaultState == "arrivals") {
            enDepartures = "From";
        } else {
            enDepartures = "To";
        }
        const enFlightnumber = "Flight Nr.";
        const enAirline = "Airline";
        const enStatus = "Status";

        /* Íslensk heiti skilgreind */

        const isSchedule = "Áætlun";
        let isDepartures = "";
        if (defaultState == "arrivals") {
            isDepartures = "Frá";
        } else {
            isDepartures = "Til";
        }
        const isFlightnumber = "Flug Nr.";
        const isAirline = "Flugfélag";
        const isStatus = "Staða";

        // Tungumál er fundið hér og headers búnir til skv. því

        if (defaultLanguage == "en") {
            let tableHeader = `
                <thead>
                    <tr>
                        <th>${enSchedule}</th>
                        <th>${enDepartures}</th>
                        <th>${enFlightnumber}</th>
                        <th>${enAirline}</th>
                        <th>${enStatus}</th>
                    </tr>
                </thead>
                <tbody>
            `;
            return tableHeader;
        } else {
            let tableHeader = `
                <thead>
                    <tr>
                        <th>${isSchedule}</th>
                        <th>${isDepartures}</th>
                        <th>${isFlightnumber}</th>
                        <th>${isAirline}</th>
                        <th>${isStatus}</th>
                    </tr>
                </thead>
                <tbody>
            `;
            return tableHeader;
        }
    }

    function init() {
        btnLangIcelandic.addEventListener("click", function() {
            setLanguage("is");
        });
        btnLangEnglish.addEventListener("click", function() {
            setLanguage("en");
        });
        btnArrivals.addEventListener("click", function() {
            defaultState = "arrivals";
            apiCall(defaultLanguage, defaultState);
        });
        btnDepartures.addEventListener("click", function() {
            defaultState = "departures";
            apiCall(defaultLanguage, defaultState);
        });
        apiCall(defaultLanguage, defaultState);
    }
    init();

    function apiCall(defaultLanguage, defaultState) {
        $.ajax({ /*eslint no-undef: "off"*/
            'url': 'https://apis.is/flight',
            'type': 'GET',
            'dataType': 'json',
            'data': {
                'language': defaultLanguage,
                'type': defaultState
            },
            'success': function(response) {
                let data = response.results;
                flightsTables.innerHTML = "";
                generateTable(data, defaultLanguage, defaultState);
            }
        });
    }

    function generateTable(data, defaultLanguage, defaultState) {
        /**
         * Taflan sjálf er búin til og fyllt hér
         * Tekur við gögnum frá apiCall, tungumál og komum eða brottförum
         */

        let tableTotal = "";
        let tableStart = `
                    <table class="table table-striped table-hover">
                        `;
        tableTotal = tableStart;

        // Býr til headers með createHeaders()

        let tableHeader = createHeaders(defaultLanguage, defaultState);

        // Hreinsar tableRows og skilgreinir. Hreinsunin tryggir örugga keyrslu
        // þegar skipt er um ferðamáta / tungumál

        let tableRows = "";

        // Keyrt í gegnum data fylkið og raðir búnar til fyrir hvert gildi.

        for (let i of data) {
            if (i.to == null) {
                i.to = i.from;
            }
            tableRows += `
                		<tr>
                			<td>${ i.plannedArrival }</td>
                			<td>${ i.to }</td>
                			<td>${ i.flightNumber }</td>
                			<td>${ i.airline }</td>
                			<td>${ i.realArrival}</td>
                		</tr>
                        `;
        }

        // Lokum töflunni.

        let tableEnd = `
                        </tbody>
                    </table>
        `;

        // tableTotal er fjölmennt með töflugildum og troðið beint inn í DOMið

        tableTotal = tableStart + tableHeader + tableRows + tableEnd;
        flightsTables.innerHTML += tableTotal;
    }

    function setLanguage(language) {
        if(language=="en"){
            btnArrivals.textContent = "Arrivals";
            btnDepartures.textContent = "Departures";
            headerTitle.textContent = "Arrivals and Departures";
        }else {
            btnArrivals.textContent = "Komur";
            btnDepartures.textContent = "Brottfarir";
            headerTitle.textContent = "Komur og Brottfarir";
        }
        defaultLanguage = language;
        apiCall(defaultLanguage, defaultState);
    }
});

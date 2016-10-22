"use strict";

document.addEventListener('DOMContentLoaded', function () {
    flights();
});

var flights = function flights() {
    // Default stillingar skilgreindar. Appið mun alltaf opnast á íslensku og sýnir komur.
    var defaultLanguage = "is";
    var defaultState = "arrivals";

    // Takkar skilgreindir.
    var btnLangIcelandic = document.querySelector("button.icelandic");
    var btnLangEnglish = document.querySelector("button.english");
    var btnDepartures = document.querySelector("button.departures");
    var btnArrivals = document.querySelector("button.arrivals");
    var headerTitle = document.querySelector("h1#titleHeader");

    // Taflan skilgreind svo öll function innan flights(); hafi aðgang að henni
    var flightsTables = document.querySelector('.flightsTable');

    function createHeaders(defaultLanguage, defaultState) {
        /**
         * Tekur tvö gildi: tungumál og komu/brottfarir
         * Býr til header fyrir HTML töflu.
         * is/enDepartures nær bæði yfir komu og brottfarir til að einfalda kóða.
         */

        /* Ensk heiti skilgreind */

        var enSchedule = "Schedule";
        var enDepartures = "";
        if (defaultState == "arrivals") {
            enDepartures = "From";
        } else {
            enDepartures = "To";
        }
        var enFlightnumber = "Flight Nr.";
        var enAirline = "Airline";
        var enStatus = "Status";

        /* Íslensk heiti skilgreind */

        var isSchedule = "Áætlun";
        var isDepartures = "";
        if (defaultState == "arrivals") {
            isDepartures = "Frá";
        } else {
            isDepartures = "Til";
        }
        var isFlightnumber = "Flug Nr.";
        var isAirline = "Flugfélag";
        var isStatus = "Staða";

        // Tungumál er fundið hér og headers búnir til skv. því

        if (defaultLanguage == "en") {
            var tableHeader = "\n                <thead>\n                    <tr>\n                        <th>" + enSchedule + "</th>\n                        <th>" + enDepartures + "</th>\n                        <th>" + enFlightnumber + "</th>\n                        <th>" + enAirline + "</th>\n                        <th>" + enStatus + "</th>\n                    </tr>\n                </thead>\n                <tbody>\n            ";
            return tableHeader;
        } else {
            var _tableHeader = "\n                <thead>\n                    <tr>\n                        <th>" + isSchedule + "</th>\n                        <th>" + isDepartures + "</th>\n                        <th>" + isFlightnumber + "</th>\n                        <th>" + isAirline + "</th>\n                        <th>" + isStatus + "</th>\n                    </tr>\n                </thead>\n                <tbody>\n            ";
            return _tableHeader;
        }
    }

    function init() {
        btnLangIcelandic.addEventListener("click", function () {
            setLanguage("is");
        });
        btnLangEnglish.addEventListener("click", function () {
            setLanguage("en");
        });
        btnArrivals.addEventListener("click", function () {
            defaultState = "arrivals";
            apiCall(defaultLanguage, defaultState);
        });
        btnDepartures.addEventListener("click", function () {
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
            'success': function success(response) {
                var data = response.results;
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

        var tableTotal = "";
        var tableStart = "\n                    <table class=\"table table-striped table-hover\">\n                        ";
        tableTotal = tableStart;

        var tableHeader = createHeaders(defaultLanguage, defaultState);
        var tableRows = "";

        var _iteratorNormalCompletion = true;
        var _didIteratorError = false;
        var _iteratorError = undefined;

        try {
            for (var _iterator = data[Symbol.iterator](), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
                var i = _step.value;

                if (i.to == null) {
                    i.to = i.from;
                }
                tableRows += "\n                \t\t<tr>\n                \t\t\t<td>" + i.plannedArrival + "</td>\n                \t\t\t<td>" + i.to + "</td>\n                \t\t\t<td>" + i.flightNumber + "</td>\n                \t\t\t<td>" + i.airline + "</td>\n                \t\t\t<td>" + i.realArrival + "</td>\n                \t\t</tr>\n                        ";
            }
        } catch (err) {
            _didIteratorError = true;
            _iteratorError = err;
        } finally {
            try {
                if (!_iteratorNormalCompletion && _iterator.return) {
                    _iterator.return();
                }
            } finally {
                if (_didIteratorError) {
                    throw _iteratorError;
                }
            }
        }

        var tableEnd = "\n                        </tbody>\n                    </table>\n        ";

        tableTotal = tableStart + tableHeader + tableRows + tableEnd;
        flightsTables.innerHTML += tableTotal;
    }

    function setLanguage(language) {
        if (language == "en") {
            btnArrivals.textContent = "Arrivals";
            btnDepartures.textContent = "Departures";
            headerTitle.textContent = "Arrivals and Departures";
        } else {
            btnArrivals.textContent = "Komur";
            btnDepartures.textContent = "Brottfarir";
            headerTitle.textContent = "Komur og Brottfarir";
        }
        defaultLanguage = language;
        apiCall(defaultLanguage, defaultState);
    }
};

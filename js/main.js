/**
 * AngularJS Tutorial 1
 * @author Nick Kaye <nick.c.kaye@gmail.com>
 */

/**
 * Main AngularJS Web Application
 */
var app = angular.module('thorsteinnPortfolio', [
  'ngRoute'
]);

/**
 * Configure the Routes
 */
app.config(['$routeProvider', '$locationProvider', function ($routeProvider, $locationProvider) {
    $routeProvider
        // Home
        .when("/", {
                        templateUrl: "routes/home.html",
                        controller: "PageCtrl",
                        activeNav: 'home'
                    })
        // Pages
        .when("/forms", {
                        templateUrl: "routes/forms.html",
                        controller: "PageCtrl",
                        activeNav: 'forms'
                    })
        .when("/medals", {
                        templateUrl: "routes/medals.html",
                        controller: "PageCtrl",
                        activeNav: 'medals'
                    })
        .when("/text", {
                        templateUrl: "routes/text.html",
                        controller: "PageCtrl",
                        activeNav: 'text'
                    })
        // else 404
        .otherwise({redirectTo: '/'})
    }]);

/**
 * Controls all other Pages
 */
app.controller('PageCtrl', ['$scope', '$route', function ($scope, $route) {

  $scope.route = $route;

}]);

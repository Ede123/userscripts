// ==UserScript==
// @name        GitHub Latest
// @namespace   https://github.com/Ede123/userscripts
// @version     1.2
// @description Always keep an eye on the latest activity of your favorite projects
// @icon        https://raw.githubusercontent.com/Ede123/userscripts/master/icons/GitHub.png
// @author      Eduard Braun <eduard.braun2@gmx.de>
// @license     GPL-3.0-or-later; https://www.gnu.org/licenses/gpl-3.0.txt
// @include     https://github.com/*
// @grant       none
// ==/UserScript==


// redirect link to automatically sort "your stars" by "recently active"
document.body.addEventListener('mousedown', function (e) {
    var link = e.target.closest('a[href]');
    if (!link) return;
  
    var url = new URL(link.href);

    if (url.searchParams.get('tab') === 'stars' && !url.searchParams.has('sort')) {
        url.searchParams.set('sort', 'updated');
        link.href = url.href;
    }
});

// add a button to "latest issues"
function addLatestButton() {
    if (document.getElementById("latest-button")) {
        return;
    }
  
    if (document.readyState !== 'complete') {
        return;
    }
  
    var reponav = document.querySelector('nav[aria-label="Repository"]');
    if (!reponav) {
        return;
    }

    var reponav_list = reponav.querySelector(':scope > ul[role="list"]');
    if (!reponav_list) {
        return;
    }

    var list_item_issues = reponav_list.querySelector('a[data-tab-item="issues"]').closest('li');
    var list_item_issues_copy = list_item_issues.cloneNode(true);
    list_item_issues_copy.style.marginLeft = "auto";

    var button = list_item_issues_copy.querySelector('a[data-tab-item="issues"]');
    button.id = "latest-button"
    button.href += "?q=sort:updated-desc";

    // unselect
    button.removeAttribute("aria-current");

    // adjust icon
    var icon = button.getElementsByTagName("svg")[0];
    icon.setAttribute("class", icon.getAttribute("class").replace("octicon-issue-opened", "octicon-flame"));
    icon.innerHTML = '<path fill-rule="evenodd" d="M5.05 0.31c0.81 2.17 0.41 3.38-0.52 4.31-0.98 1.05-2.55 1.83-3.63 3.36-1.45 2.05-1.7 6.53 3.53 7.7-2.2-1.16-2.67-4.52-0.3-6.61-0.61 2.03 0.53 3.33 1.94 2.86 1.39-0.47 2.3 0.53 2.27 1.67-0.02 0.78-0.31 1.44-1.13 1.81 3.42-0.59 4.78-3.42 4.78-5.56 0-2.84-2.53-3.22-1.25-5.61-1.52 0.13-2.03 1.13-1.89 2.75 0.09 1.08-1.02 1.8-1.86 1.33-0.67-0.41-0.66-1.19-0.06-1.78 1.25-1.23 1.75-4.09-1.88-6.22l-0.02-0.02z"/>';

    // adjust name
    var label = button.querySelector('span[data-component="text"]');
    label.textContent = "Latest issues";
    label.setAttribute("data-content", "Latest issues");
  
    // remove counter
    list_item_issues_copy
        .querySelectorAll('.counter, .Counter, [data-component="counter"]')
        .forEach(counter => counter.remove());

    reponav_list.appendChild(list_item_issues_copy);
}


// observe GitHub navigation changes
var add_button_timer;

function scheduleLatestButton() {
    clearTimeout(add_button_timer);

    add_button_timer = setTimeout(function() {
        addLatestButton();
    }, 100);
}

var observer = new MutationObserver(scheduleLatestButton);

observer.observe(document.documentElement, {
    childList: true,
    subtree: true
});

// retry when document finishes loading
document.addEventListener('readystatechange', function() {
    if (document.readyState === 'complete') {
        scheduleLatestButton();
    }
});

// initial installation
scheduleLatestButton();

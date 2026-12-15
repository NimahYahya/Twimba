import { tweetsData } from './data.js'
import { v4 as uuidv4 } from 'https://jspm.dev/uuid';

const newTweets =
    JSON.parse(localStorage.getItem('newTweets')) ?? []

tweetsData.unshift(...newTweets)

const savedReplies =
    JSON.parse(localStorage.getItem('tweetReplies')) ?? {}

tweetsData.forEach(function(tweet) {
    if (savedReplies[tweet.uuid]) {
        tweet.replies = savedReplies[tweet.uuid]
    }
})
const reactions =
    JSON.parse(localStorage.getItem('tweetReactions')) ?? {}



tweetsData.forEach(function(tweet) {
    const saved = reactions[tweet.uuid]

    if (saved) {
        tweet.likes = saved.likes
        tweet.isLiked = saved.isLiked
        tweet.retweets = saved.retweets
        tweet.isRetweeted = saved.isRetweeted
    }
})
document.addEventListener('click', function(e) {
    if (!(e.target instanceof Element)) return

    const target = e.target.closest(
        '[data-like], [data-retweet], [data-reply], ' +
        '[data-delete], [data-send-reply], #tweet-btn'
    )

    if (!target) return

    if (target.dataset.sendReply) {
        handleAddReply(target.dataset.sendReply)
    }
    else if (target.dataset.like) {
        handleLikeClick(target.dataset.like)
    }
    else if (target.dataset.retweet) {
        handleRetweetClick(target.dataset.retweet)
    }
    else if (target.dataset.reply) {
        handleReplyClick(target.dataset.reply)
    }
    else if (target.dataset.delete) {
        handleDeleteClick(target.dataset.delete)
    }
    else if (target.id === 'tweet-btn') {
        handleTweetBtnClick()
    }
})

function saveReactions(tweet) {
    reactions[tweet.uuid] = {
        likes: tweet.likes,
        isLiked: tweet.isLiked,
        retweets: tweet.retweets,
        isRetweeted: tweet.isRetweeted
    }

    localStorage.setItem('tweetReactions', JSON.stringify(reactions))
}

 
function handleLikeClick(tweetId){ 
    const targetTweetObj = tweetsData.filter(function(tweet){
        return tweet.uuid === tweetId
    })[0]

    if (targetTweetObj.isLiked){
        targetTweetObj.likes--
    }
    else{
        targetTweetObj.likes++ 
    }
    targetTweetObj.isLiked = !targetTweetObj.isLiked
    saveReactions(targetTweetObj)
    
    
    render()
}

function handleRetweetClick(tweetId){
    const targetTweetObj = tweetsData.filter(function(tweet){
        return tweet.uuid === tweetId
    })[0]
    
    if(targetTweetObj.isRetweeted){
        targetTweetObj.retweets--
    }
    else{
        targetTweetObj.retweets++
    }
    targetTweetObj.isRetweeted = !targetTweetObj.isRetweeted
    saveReactions(targetTweetObj)
    render() 
}

function handleReplyClick(replyId){
    // document.getElementById(`replies-${replyId}`).classList.toggle('hidden')
    const replies = document.getElementById(`replies-${replyId}`)
    replies.classList.toggle('hidden')

    if (!replies.classList.contains('hidden')) {
        document.getElementById(`reply-input-${replyId}`).focus()
    }
}

function handleAddReply(tweetId) {
    const tweet = tweetsData.find(function(tweet) {
        return tweet.uuid === tweetId
    })

    const replyInput =
        document.getElementById(`reply-input-${tweetId}`)

    if (!tweet || !replyInput) return

    const replyText = replyInput.value.trim()

    if (!replyText) {
        replyInput.focus()
        return
    }

    tweet.replies.push({
        handle: '@Scrimba',
        profilePic: 'images/scrimbalogo.png',
        tweetText: replyText,
        uuid: uuidv4()
    })

    // حفظ الردود
    const repliesByTweet =
        JSON.parse(localStorage.getItem('tweetReplies')) ?? {}

    repliesByTweet[tweetId] = tweet.replies

    localStorage.setItem(
        'tweetReplies',
        JSON.stringify(repliesByTweet)
    )

    render()

    // إظهار الردود بعد إعادة الرسم
    document.getElementById(`replies-${tweetId}`)
        .classList.remove('hidden')

    document.getElementById(`reply-input-${tweetId}`).focus()
}

function handleDeleteClick(tweetId){
    const targetTweetObj= tweetsData.filter(function(tweet){
        return tweet.uuid === tweetId
    })[0]
    tweetsData.splice(tweetsData.indexOf(targetTweetObj), 1)
   
    
    render()
}
function handleTweetBtnClick(){
    const tweetInput = document.getElementById('tweet-input')
    const tweetText = tweetInput.value.trim()
    if (!tweetText) return

   const newTweet = {
            handle: `@Scrimba`,
            profilePic: `images/scrimbalogo.png`,
            likes: 0,
            retweets: 0,
            tweetText: tweetInput.value,
            replies: [],
            isLiked: false,
            isRetweeted: false,
            uuid: uuidv4()
        }
        tweetsData.unshift(newTweet)
         newTweets.unshift(newTweet)
    localStorage.setItem('newTweets', JSON.stringify(newTweets))
    render()
    tweetInput.value = ''
    }



function getFeedHtml() {
    const escapeText = text => String(text)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')

    return tweetsData.map(function(tweet) {
        // تجهيز الردود الموجودة أولًا
        const repliesHtml = tweet.replies.map(function(reply) {
            return `
                <div class="tweet-reply">
                    <div class="tweet-inner">
                        <img
                            src="${reply.profilePic}"
                            class="profile-pic"
                            alt=""
                        >
                        <div>
                            <p class="handle">${escapeText(reply.handle)}</p>
                            <p class="tweet-text">${escapeText(reply.tweetText)}</p>
                        </div>
                    </div>
                </div>
            `
        }).join('')

        return `
            <div class="tweet">
                <div class="tweet-inner">
                    <img
                        src="${tweet.profilePic}"
                        class="profile-pic"
                        alt=""
                    >

                    <div>
                        <p class="handle">${escapeText(tweet.handle)}</p>
                        <p class="tweet-text">${escapeText(tweet.tweetText)}</p>

                        <div class="tweet-details">
                            <span class="tweet-detail">
                                <i class="fa-regular fa-comment-dots"
                                   data-reply="${tweet.uuid}"></i>
                                ${tweet.replies.length}
                            </span>

                            <span class="tweet-detail">
                                <i class="fa-solid fa-heart ${tweet.isLiked ? 'liked' : ''}"
                                   data-like="${tweet.uuid}"></i>
                                ${tweet.likes}
                            </span>

                            <span class="tweet-detail">
                                <i class="fa-solid fa-retweet ${tweet.isRetweeted ? 'retweeted' : ''}"
                                   data-retweet="${tweet.uuid}"></i>
                                ${tweet.retweets}
                            </span>

                            <span class="tweet-detail">
                                <i class="fa-solid fa-trash"
                                   data-delete="${tweet.uuid}"></i>
                            </span>
                        </div>
                    </div>
                </div>

                <div class="hidden" id="replies-${tweet.uuid}">
                    <!-- الردود الموجودة -->
                    ${repliesHtml}

                    <!-- مربع الكتابة بعد جميع الردود -->
                    <div class="reply-composer">
                        <img
                            src="images/scrimbalogo.png"
                            class="reply-avatar"
                            alt=""
                        >

                        <div class="reply-body">
                            <textarea
                                id="reply-input-${tweet.uuid}"
                                class="reply-input"
                                placeholder="Tweet your reply..."
                                aria-label="Write your reply"
                                rows="2"
                            ></textarea>

                            <button
                                type="button"
                                class="reply-send"
                                data-send-reply="${tweet.uuid}"
                            >
                                Reply
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `
    }).join('')
}

function render(){
    document.getElementById('feed').innerHTML = getFeedHtml()
}

render()


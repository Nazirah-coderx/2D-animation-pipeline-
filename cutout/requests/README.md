# Script requests

One `.txt` file per story. The file name becomes the story id. Saving it on a
`claude/afterlight-*` branch starts the writer. Needs the repository secret `GROQ_API_KEY`.

Made-up story (about 200 words):

    idea: why patient people end up ahead, told with one bag of seed
    type: story

True story (about 120 words). The writer may only use the facts you list:

    idea: the ship found sailing with nobody aboard
    type: true
    words: 120
    facts:
    - one checked fact per line

To try another writer, add a line such as `model: qwen/qwen3.8-27b`.

The draft appears in `cutout/samples/<id>.json`, with Adam's narration in
`cutout/audio/samples/<id>/voice.wav`. Edit the request to get a new draft.
A draft has no scenes yet, so it is not turned into a video or published.

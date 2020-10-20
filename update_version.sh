#!/bin/sh

# Get the current branch name
branch_name=$(git branch | grep "*" | sed "s/\* //")

# If branch is not dev, do not increment version
if [[ $branch_name != "dev" ]]
    then
        echo "ERROR: update_version.sh should only be executed on dev"
        exit 0
fi

# Get current version number from version.js
major_version_regex='.*major_version: ([0-9]*),.*minor_version: ([0-9]*).*,'
foo=$(<$(pwd)/web/src/utils/version.js)

if [[ $foo =~ $major_version_regex ]]
    then
        major_version="${BASH_REMATCH[1]}"
        minor_version="${BASH_REMATCH[2]}"
else
echo "Error: Regex does not match"
fi

# Rewrite to version.js with incremented version number
cat > $(pwd)/web/src/utils/version.js <<EOM
const versionInfo = {
    major_version: $major_version,
    minor_version: $(( minor_version + 1 )),
    version_string: "$major_version.$(( minor_version + 1 ))",
    dev_version_string: "$major_version.$(( minor_version + 2 )) beta",
};

export default versionInfo;
EOM

git add $(pwd)/web/src/utils/version.js
git commit -m "update_version.sh: Version # in version.js incremented"